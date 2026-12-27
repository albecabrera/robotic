"""Models, animates and renders every 3D loop of the site.

Each loop demonstrates the concept of the card it sits on. Scenes are rendered
on pure black; the site composites them with `mix-blend-mode: screen`, so no
alpha channel (and no per-browser alpha codec) is needed.

    blender -b --python blender/render.py -- [--scenes a,b] [--still 0.4]
                                             [--out public/3d] [--blend DIR]

Writes <scene>.mp4 and <scene>.webp (poster) into --out. Needs ffmpeg and cwebp on PATH.
"""
import argparse
import math
import random
import subprocess
import sys
import tempfile
from math import cos, pi, sin, tau
from pathlib import Path

import bpy
from mathutils import Vector

FPS = 30
ORANGE, PURPLE, BLUE, GREEN, AMBER, RED = (
    "#f97316", "#a855f7", "#3b82f6", "#22c55e", "#fbbf24", "#ef4444")
WHITE, GREY, DARK = "#f1f1f4", "#7b7f8c", "#30333d"


# ── Toolkit ────────────────────────────────────────────────────────────────

def linear(hex_color):
    channels = [int(hex_color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in channels] + [1]


def mat(color, glow=0.0, rough=.35, metal=0.0):
    m = bpy.data.materials.new("mat")
    m.use_nodes = True
    s = m.node_tree.nodes["Principled BSDF"].inputs
    s["Base Color"].default_value = linear(color)
    s["Roughness"].default_value = rough
    s["Metallic"].default_value = metal
    s["Emission Color"].default_value = linear(color)
    s["Emission Strength"].default_value = glow
    return m


def finish(o, material, bevel=0.0, parent=None, smooth=True):
    if material:
        o.data.materials.append(material)
    if bevel:
        b = o.modifiers.new("bevel", "BEVEL")
        b.width, b.segments = bevel, 4
    if smooth and o.type == "MESH":
        for p in o.data.polygons:
            p.use_smooth = True
        o.modifiers.new("normals", "WEIGHTED_NORMAL")
    o.parent = parent
    return o


def box(size, loc, material, bevel=.06, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, material, bevel, parent)


def cyl(r, h, loc, material, bevel=.04, parent=None, rot=(0, 0, 0), r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=r, radius2=r if r2 is None else r2,
                                    depth=h, location=loc, rotation=rot)
    return finish(bpy.context.object, material, bevel, parent)


def ball(r, loc, material, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=loc)
    return finish(bpy.context.object, material, 0, parent)


def torus(r, thick, loc, material, parent=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=thick, major_segments=96,
                                     minor_segments=20, location=loc, rotation=rot)
    return finish(bpy.context.object, material, 0, parent)


def rod(a, b, r, material, parent=None):
    a, b = Vector(a), Vector(b)
    o = cyl(r, (b - a).length, (a + b) / 2, material, 0, parent)
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = (b - a).to_track_quat("Z", "Y")
    return o


def outline(points, depth, material, bevel=.05, parent=None):
    """Extruded closed 2D shape standing in the XZ plane."""
    c = bpy.data.curves.new("shape", "CURVE")
    c.dimensions, c.fill_mode = "2D", "BOTH"
    c.extrude, c.bevel_depth, c.bevel_resolution = depth / 2, bevel, 4
    s = c.splines.new("POLY")
    s.points.add(len(points) - 1)
    for p, (x, y) in zip(s.points, points):
        p.co = (x, y, 0, 1)
    s.use_cyclic_u = True
    o = bpy.data.objects.new("shape", c)
    bpy.context.collection.objects.link(o)
    o.rotation_euler = (pi / 2, 0, 0)
    return finish(o, material, 0, parent, smooth=False)


def empty(loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new("rig", None)
    bpy.context.collection.objects.link(o)
    o.location, o.parent = loc, parent
    return o


def frames():
    return bpy.context.scene.frame_end


def anim(o, path, fn, index=-1):
    """Keyframe `path` with fn(t), t in [0, 1). fn must be periodic to loop."""
    n = frames()
    for f in range(n):
        value = fn(f / n)
        if index >= 0:
            getattr(o, path)[index] = value
        else:
            setattr(o, path, value)
        o.keyframe_insert(path, index=index, frame=f + 1)


def anim_glow(m, fn):
    socket = m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
    for f in range(frames()):
        socket.default_value = fn(f / frames())
        socket.keyframe_insert("default_value", frame=f + 1)


def ease(t, a=0.0, b=1.0):
    """Smootherstep from 0 to 1 while t runs from a to b."""
    x = min(1, max(0, (t - a) / (b - a)))
    return x * x * x * (x * (x * 6 - 15) + 10)


def window(t, a, b, fade=.06):
    """0 → 1 around a, back to 0 around b."""
    return ease(t, a, a + fade) - ease(t, b, b + fade)


def bump(t, center, width):
    """Periodic soft pulse, 1 at center."""
    d = abs((t - center + .5) % 1 - .5) / width
    return 0 if d >= 1 else (1 + cos(pi * d)) / 2


def along(points, u):
    """Point at fraction u of a polyline."""
    pts = [Vector(p) for p in points]
    lengths = [(b - a).length for a, b in zip(pts, pts[1:])]
    d = u * sum(lengths)
    for a, b, l in zip(pts, pts[1:], lengths):
        if d <= l:
            return a.lerp(b, d / l)
        d -= l
    return pts[-1]


def sway(root, degrees=10):
    anim(root, "rotation_euler", lambda t: math.radians(degrees) * sin(tau * t), 2)


# ── Card loops ─────────────────────────────────────────────────────────────

def blocks(color):
    """Block programming: commands snap together into a program."""
    root = empty((0, 0, -.1))
    mats = [mat(AMBER, .15), mat(color, .15), mat(BLUE, .15)]
    for i, (w, m) in enumerate(zip((1.5, 1.9, 1.6), mats)):
        z = .62 - i * .56
        rig = empty((0, 0, z), root)
        box((w, .6, .5), (w / 2 - .95, 0, 0), m, .08, rig)
        box((.34, .5, .12), (-.5, 0, -.29), m, .03, rig)
        for k in range(2):
            box((.3, .06, .16), (-.45 + k * .45, -.31, 0), mat(WHITE, .5), .025, rig)
        side = 1 if i % 2 else -1

        def x(t, i=i, side=side):
            away = 1 - ease(t, .05 + i * .13, .22 + i * .13) + ease(t, .82, .98)
            return side * .42 * away
        anim(rig, "location", x, 0)
        anim(rig, "rotation_euler", lambda t, x=x: x(t) * .3, 1)


def phone(color):
    """App development: tiles pop onto the home screen."""
    root = empty()
    box((1.3, .16, 2.4), (0, 0, 0), mat(DARK, metal=.6), .1, root)
    box((1.14, .04, 2.2), (0, -.08, 0), mat("#0c0d12", rough=.15), .06, root)
    palette = [color, BLUE, ORANGE, GREEN, AMBER, RED]
    for i in range(12):
        c, r = i % 3, i // 3
        o = box((.26, .1, .26), (-.35 + c * .35, -.14, .7 - r * .4),
                mat(palette[(i * 5 + r) % 6], .5), .05, root)
        start = .04 + (c + r) * .06

        def s(t, start=start):
            v = window(t, start, .84, .09)
            v += .22 * bump(t, start + .09, .06)
            return (max(v, .001),) * 3
        anim(o, "scale", s)
    sway(root, 16)


def browser(color):
    """Web development: a page assembles from its layout blocks."""
    root = empty()
    box((2.5, .14, 1.9), (0, 0, 0), mat(DARK, metal=.4), .07, root)
    box((2.5, .18, .3), (0, -.01, .8), mat(color, .25), .06, root)
    for i in range(3):
        ball(.055, (-1.05 + i * .19, -.12, .8), mat(WHITE, .7), root)
    parts = [((2.1, .1, .42), (0, .34), color, .5), ((.62, .1, .5), (-.74, -.25), WHITE, .3),
             ((.62, .1, .5), (0, -.25), WHITE, .3), ((.62, .1, .5), (.74, -.25), WHITE, .3),
             ((2.1, .1, .14), (0, -.7), GREY, .3)]
    for i, (size, (x, z), c, g) in enumerate(parts):
        o = box(size, (x, -.12, z), mat(c, g), .035, root)
        a = .06 + i * .09
        anim(o, "location", lambda t, a=a: -.12 - 1.1 * (1 - window(t, a, .84, .12)), 1)
        anim(o, "scale", lambda t, a=a: (max(window(t, a, .84, .12), .001),) * 3)
    sway(root, 12)


def tree(color):
    """Data structures: breadth-first traversal of a binary tree."""
    root = empty((0, 0, .05))
    pos = [(0, 0, .95), (-.72, 0, .05), (.72, 0, .05),
           (-1.12, 0, -.85), (-.38, 0, -.85), (.38, 0, -.85), (1.12, 0, -.85)]
    line = mat(GREY, .08)
    for i in range(1, 7):
        rod(pos[(i - 1) // 2], pos[i], .04, line, root)
    for i, p in enumerate(pos):
        m = mat(color, .1)
        o = ball(.27, p, m, root)
        c = .1 + i * .11
        anim_glow(m, lambda t, c=c: .1 + 1.6 * bump(t, c, .1))
        anim(o, "scale", lambda t, c=c: (1 + .28 * bump(t, c, .1),) * 3)
    sway(root, 18)


def bits(color):
    """Data: every cube is a bit flipping between 0 (dark) and 1 (lit)."""
    root = empty()
    rnd = random.Random(4)
    on, off = mat(color, .9), mat(DARK, rough=.3)
    for r in range(4):
        for c in range(4):
            rig = empty((-.87 + c * .58, 0, .87 - r * .58), root)
            box((.48, .24, .48), (0, -.12, 0), on, .05, rig)
            box((.48, .24, .48), (0, .12, 0), off, .05, rig)
            phase, base = rnd.random() * .3 + .05, rnd.choice((0, pi))
            anim(rig, "rotation_euler", lambda t, p=phase, b=base:
                 b + pi * ease(t, p, p + .14) + pi * ease(t, p + .48, p + .62), 2)


def sorting(color):
    """Algorithms: bubble sort, one swap at a time."""
    root = empty((0, 0, -.95))
    values = [4, 2, 5, 1, 3]
    order, swaps = list(range(5)), []
    for end in range(4, 0, -1):
        for j in range(end):
            if values[order[j]] > values[order[j + 1]]:
                order[j], order[j + 1] = order[j + 1], order[j]
                swaps.append((order[j], order[j + 1], j))
    step = .72 / len(swaps)
    box((2.7, .8, .08), (0, 0, -.06), mat(DARK, metal=.4), .03, root)
    for b in range(5):
        m = mat(color, .12)
        h = .36 * values[b]
        o = box((.4, .4, h), (0, 0, h / 2), m, .06, root)
        moves = [(k, j if left == b else j + 1, -1 if left == b else 1)
                 for k, (left, right, j) in enumerate(swaps) if b in (left, right)]

        def place(t, b=b, moves=moves):
            x, y = float(b), 0.0
            for k, slot, side in moves:
                e = ease(t, .04 + k * step, .04 + (k + .85) * step)
                x += (slot - x) * e
                y += side * .42 * sin(pi * e)
            back = ease(t, .87, .99)
            return ((x + (b - x) * back - 2) * .52, y, h_half[b])
        h_half = {i: .18 * values[i] for i in range(5)}
        anim(o, "location", place)
        anim_glow(m, lambda t, moves=moves: .12 + max(
            [0] + [.9 * bump(t, .04 + (k + .42) * step, step * .7) for k, _, _ in moves]))


def chip(color):
    """Computer systems: signals run through traces into the processor."""
    root = empty((0, 0, -.1))
    box((2.5, 2.5, .1), (0, 0, -.12), mat("#14342a", rough=.5), .04, root)
    box((1.1, 1.1, .26), (0, 0, .08), mat(DARK, metal=.5), .05, root)
    core = mat(color, .3)
    box((.62, .62, .08), (0, 0, .23), core, .03, root)
    anim_glow(core, lambda t: .3 + 1.3 * bump((t * 2) % 1, .5, .3))
    trace, pin = mat(color, .12), mat("#c9ccd6", metal=.9, rough=.25)
    for side in range(4):
        rig = empty(parent=root)
        rig.rotation_euler[2] = side * pi / 2
        for i in range(3):
            y = (i - 1) * .32
            path = [(1.2, y * 2.4, -.05), (.95, y * 2.4, -.05), (.75, y, -.05), (.5, y, -.05)]
            for a, b in zip(path, path[1:]):
                rod(a, b, .022, trace, rig)
            box((.2, .12, .06), (.6, y, 0), pin, .015, rig)
            p = ball(.06, path[0], mat(color, 3), rig)
            shift = ((side * 3 + i) * .37) % 1
            anim(p, "location", lambda t, path=path, s=shift: along(path, ease((t * 2 + s) % 1)))
    root.scale = (.86,) * 3
    anim(root, "rotation_euler", lambda t: .6 + .15 * sin(tau * t), 2)


def network(color):
    """Networking: packets hop between hosts through a router."""
    root = empty()
    hub = mat(color, .5)
    o = box((.62, .62, .34), (0, 0, 0), hub, .08, root)
    anim_glow(hub, lambda t: .3 + .9 * bump((t * 3) % 1, .5, .3))
    cable = mat(GREY, .1)
    hosts = [(1.12 * cos(tau * i / 6), 1.12 * sin(tau * i / 6), .16 * (-1) ** i) for i in range(6)]
    for i, p in enumerate(hosts):
        rod((0, 0, 0), p, .03, cable, root)
        m = mat(WHITE if i % 2 else color, .15)
        ball(.22, p, m, root)
        q = hosts[(i + 2) % 6]
        pk = box((.15, .15, .15), p, mat(AMBER, 2), .03, root)
        anim(pk, "location", lambda t, p=p, q=q, s=(i * .37) % 1:
             along([p, (0, 0, .28), q], ease((t * 2 + s) % 1)))
        anim(pk, "scale", lambda t, s=(i * .37) % 1:
             (max(.01, sin(pi * ((t * 2 + s) % 1)) ** .5),) * 3)
    anim(root, "rotation_euler", lambda t: tau / 3 * t, 2)
    root.location[2] = -.05


def lock(color):
    """Security: the padlock closes and arms itself."""
    root = empty((0, 0, -.35))
    body = mat(color, .1)
    b = box((1.5, .62, 1.2), (0, 0, 0), body, .16, root)
    steel = mat("#d5d8e2", metal=.9, rough=.22)
    shackle = empty((.45, 0, .5), root)
    pts = [(0, 0, -.1), (0, 0, .35)] + [
        (-.45 + .45 * cos(a), 0, .35 + .45 * sin(a)) for a in [pi * k / 24 for k in range(25)]
    ] + [(-.9, 0, .06)]
    c = bpy.data.curves.new("shackle", "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps = "3D", .12, 8, True
    s = c.splines.new("POLY")
    s.points.add(len(pts) - 1)
    for p, co in zip(s.points, pts):
        p.co = (*co, 1)
    o = bpy.data.objects.new("shackle", c)
    bpy.context.collection.objects.link(o)
    finish(o, steel, 0, shackle, smooth=False)
    opened = lambda t: 1 - window(t, .28, .82, .08)
    anim(shackle, "location", lambda t: .5 + .3 * opened(t), 2)
    anim(shackle, "rotation_euler", lambda t: -.7 * (1 - window(t, .2, .9, .09)), 2)
    hole = mat(WHITE, .4)
    cyl(.14, .08, (0, -.32, .08), hole, .01, root, (pi / 2, 0, 0))
    box((.1, .08, .34), (0, -.32, -.14), hole, .02, root)
    anim_glow(hole, lambda t: .3 + 2.2 * window(t, .33, .8, .08))
    anim_glow(body, lambda t: .08 + .5 * bump(t, .37, .12))
    anim(b, "scale", lambda t: (1 + .06 * bump(t, .37, .06), 1, 1 - .07 * bump(t, .37, .06)))
    sway(root, 14)


def person(m, loc, parent, scale=1.0):
    rig = empty(loc, parent)
    inner = empty(parent=rig)
    inner.scale = (scale,) * 3
    cyl(.32, .8, (0, 0, .4), m, .08, inner, r2=.16)
    ball(.25, (0, 0, 1.02), m, inner)
    return rig


def society(color):
    """People and society: information passes from person to person."""
    root = empty((0, 0, -.75))
    spots = [(-.95, .15, 0), (0, -.25, 0), (.95, .15, 0)]
    colors = [WHITE, color, WHITE]
    cyl(1.55, .08, (0, 0, -.05), mat(DARK, metal=.4), .03, root)
    arrive = [0, .25, .5]
    for i, p in enumerate(spots):
        m = mat(colors[i], .12)
        rig = person(m, p, root, 1.0)
        times = [arrive[i]] + ([.75] if i == 1 else [])
        anim(rig, "location", lambda t, ts=times: .16 * max(bump(t, c, .1) for c in ts), 2)
        anim_glow(m, lambda t, ts=times: .1 + .5 * max(bump(t, c, .14) for c in ts))
    msg = ball(.13, (0, 0, 2), mat(AMBER, 2.5), root)
    route = [0, 1, 2, 1, 0]

    def fly(t):
        k = int(t * 4)
        u = t * 4 - k
        a, b = Vector(spots[route[k]]), Vector(spots[route[k + 1]])
        p = a.lerp(b, u)
        p.z = 1.5 + .55 * 4 * u * (1 - u)
        return p
    anim(msg, "location", fly)


def hanoi(color):
    """Recursion: Towers of Hanoi. The board then turns so the goal becomes the start."""
    root = empty((0, 0, -.6))
    cyl(1.45, .12, (0, 0, -.06), mat(DARK, metal=.4), .04, root)
    pegs = [(.78 * cos(-pi / 2 + tau * i / 3), .78 * sin(-pi / 2 + tau * i / 3)) for i in range(3)]
    for x, y in pegs:
        cyl(.05, 1.0, (x, y, .5), mat("#c9ccd6", metal=.8, rough=.3), .02, root)
    moves = []

    def solve(n, a, b, c):
        if n:
            solve(n - 1, a, c, b)
            moves.append((n - 1, a, b))
            solve(n - 1, c, b, a)
    solve(3, 0, 1, 2)
    stacks, plan = {0: [2, 1, 0], 1: [], 2: []}, {0: [], 1: [], 2: []}
    for k, (d, a, b) in enumerate(moves):
        z0 = .13 + .23 * (len(stacks[a]) - 1)
        stacks[a].pop()
        z1 = .13 + .23 * len(stacks[b])
        stacks[b].append(d)
        plan[d].append((k, a, b, z0, z1))
    step = .8 / 7
    for d in range(3):
        o = cyl((.36, .49, .62)[d], .2, (0, 0, 0), mat((AMBER, WHITE, color)[d], .2), .06, root)
        start_z = .13 + .23 * (2 - d)

        def place(t, d=d, start_z=start_z):
            p = Vector((*pegs[0], start_z))
            for k, a, b, z0, z1 in plan[d]:
                u = (t - .02 - k * step) / (step * .94)
                if u <= 0:
                    break
                A, B = Vector((*pegs[a], z0)), Vector((*pegs[b], z1))
                top = 1.25
                if u < .3:
                    p = A.lerp(Vector((*pegs[a], top)), ease(u, 0, .3))
                elif u < .7:
                    p = Vector((*pegs[a], top)).lerp(Vector((*pegs[b], top)), ease(u, .3, .7))
                else:
                    p = Vector((*pegs[b], top)).lerp(B, ease(u, .7, 1))
            return p
        anim(o, "location", place)
    anim(root, "rotation_euler", lambda t: -tau / 3 * ease(t, .84, .99), 2)


def stack(color):
    """Data structures: push and pop on a stack."""
    root = empty((0, 0, -.95))
    box((1.7, 1.2, .1), (0, 0, -.05), mat(DARK, metal=.4), .04, root)
    for x in (-.78, .78):
        rod((x, 0, 0), (x, 0, 1.75), .035, mat(GREY, .1), root)
    for i in range(4):
        m = mat((color, AMBER, WHITE, color)[i], .15)
        o = box((1.3, .85, .34), (0, 0, 0), m, .07, root)
        a, b = .03 + i * .11, .52 + (3 - i) * .11
        z = .2 + i * .4
        anim(o, "location", lambda t, a=a, b=b, z=z: (0, 0, z + .75 * (1 - window(t, a, b, .1))))
        anim(o, "scale", lambda t, a=a, b=b: (max(window(t, a, b, .1) ** .5, .001),) * 3)
        anim_glow(m, lambda t, a=a: .12 + .8 * bump(t, a + .1, .08))
    root.rotation_euler[2] = .25


def automaton(color):
    """Formal languages: a finite automaton stepping through its states."""
    root = empty((0, 0, .02))
    states = [Vector((.95 * cos(pi / 2 - tau * i / 3), 0, .95 * sin(pi / 2 - tau * i / 3) - .15))
              for i in range(3)]
    wire = mat(GREY, .2)
    for i, p in enumerate(states):
        m = mat(color, .1)
        rot = (pi / 2, 0, 0)
        cyl(.36, .2, p, m, .05, root, rot)
        if i == 2:
            torus(.46, .035, p, mat(WHITE, .4), root, rot)
        anim_glow(m, lambda t, c=i / 3: .06 + 1.1 * bump(t, c + .06, .17))
        q = states[(i + 1) % 3]
        d = (q - p).normalized()
        a, b = p + d * .52, q - d * .6
        rod(a, b, .035, wire, root)
        head = cyl(.11, .22, b, wire, 0, root, r2=0)
        head.rotation_mode = "QUATERNION"
        head.rotation_quaternion = d.to_track_quat("Z", "Y")
    token = ball(.13, (0, 0, 0), mat(WHITE, 2), root)

    def hop(t):
        k = int(t * 3)
        u = ease(t * 3 - k, .4, 1)
        p = states[k].lerp(states[(k + 1) % 3], u)
        p.y = -.24 - .5 * sin(pi * u)
        return p
    anim(token, "location", hop)
    sway(root, 14)


def server(color):
    """Computer systems: a rack answering requests."""
    root = empty((0, 0, 0))
    box((1.7, 1.1, .1), (0, 0, 1.12), mat(DARK, metal=.5), .03, root)
    box((1.7, 1.1, .1), (0, 0, -1.12), mat(DARK, metal=.5), .03, root)
    for x in (-.8, .8):
        for y in (-.48, .48):
            box((.1, .1, 2.2), (x, y, 0), mat(DARK, metal=.5), .02, root)
    for i in range(4):
        rig = empty((0, 0, .78 - i * .52), root)
        box((1.44, .95, .4), (0, 0, 0), mat("#565b69", metal=.3), .05, rig)
        box((.55, .04, .1), (-.35, -.49, 0), mat(color, .5), .015, rig)
        for k in range(4):
            m = mat((color, GREEN, color, AMBER)[k], 1)
            ball(.05, (.12 + k * .15, -.49, 0), m, rig)
            anim_glow(m, lambda t, n=2 + (i + k) % 3, s=(i * .31 + k * .23):
                      .2 + 3 * (sin(tau * (n * t + s)) > .1))
        anim(rig, "location", lambda t, c=.15 + i * .22: -.42 * bump(t, c, .13), 1)
    root.rotation_euler[2] = .3
    anim(root, "rotation_euler", lambda t: .3 + .12 * sin(tau * t), 2)


def globe(color):
    """Digital society: connections span the globe."""
    root = empty()
    root.rotation_euler = (.35, 0, 0)
    spin = empty(parent=root)
    ball(.92, (0, 0, 0), mat("#123524", .15, rough=.5), spin)
    grid = mat(color, .45)
    for k in range(6):
        torus(.93, .014, (0, 0, 0), grid, spin, (pi / 2, 0, pi * k / 6))
    for lat in (-.5, 0, .5):
        torus(.93 * cos(lat), .014, (0, 0, .93 * sin(lat)), grid, spin)
    for k in range(6):
        a, z = tau * k / 6 + .3, .45 * (-1) ** k
        r = (.93 ** 2 - z * z) ** .5
        ball(.07, (r * cos(a), r * sin(a), z), mat(AMBER, 2), spin)
    anim(spin, "rotation_euler", lambda t: tau / 3 * t, 2)
    for tilt, speed, c in ((.5, 1, WHITE), (-.6, -1, color)):
        orbit = empty(parent=root)
        orbit.rotation_euler[1] = tilt
        torus(1.28, .01, (0, 0, 0), mat(GREY, .3), orbit)
        arm = empty(parent=orbit)
        ball(.1, (1.28, 0, 0), mat(c, 1.5), arm)
        anim(arm, "rotation_euler", lambda t, s=speed: s * tau * t, 2)


def book(color):
    """What does my child learn: pages turning in an open book."""
    root = empty((0, 0, -.3))
    root.rotation_euler[0] = .45
    cover, paper = mat(color, .15), mat(WHITE, .1, rough=.6)
    for s in (-1, 1):
        box((1.2, 1.6, .08), (s * .61, 0, 0), cover, .03, root)
        box((1.08, 1.45, .16), (s * .56, 0, .12), paper, .03, root)
    ink = mat(color, .3)
    for s in (-1, 1):
        for k in range(4):
            box((.75 - .2 * (k == 3), .06, .02), (s * .56, .45 - k * .27, .21), ink, .005, root)
    for i in range(3):
        hinge = empty((0, 0, .22), root)
        box((1.05, 1.42, .025), (.54, 0, 0), paper, .005, hinge)
        a = .05 + i * .16
        # Pages lie flat inside the block before and after turning.
        anim(hinge, "rotation_euler", lambda t, a=a: -pi * ease(t, a, a + .42), 1)
        anim(hinge, "location", lambda t, a=a:
             .19 + .06 * sin(pi * ease(t, a, a + .42)), 2)


def heart(color):
    """How can I help: a heartbeat."""
    root = empty((0, 0, .05))
    pts = []
    for k in range(96):
        a = tau * k / 96
        if min(a, tau - a) < .3 or abs(a - pi) < .3:
            continue  # blunt both cusps, otherwise the bevel shoots out as spikes
        pts.append((.064 * 16 * sin(a) ** 3,
                    .064 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a))))
    m = mat(color, .15)
    o = outline(pts, .3, m, .14, root)
    beat = lambda t: bump(t * 2 % 1, .2, .14) + .55 * bump(t * 2 % 1, .46, .14)
    anim(o, "scale", lambda t: (1 + .13 * beat(t) - .12,) * 3)
    anim_glow(m, lambda t: .12 + .55 * beat(t))
    for k in range(2):
        ring = torus(1, .018, (0, .3, 0), mat(color, 1.2), root, (pi / 2, 0, 0))
        u = lambda t, k=k: (t * 2 + .8) % 1 if k == 0 else (t * 2 + .5) % 1
        anim(ring, "scale", lambda t, u=u: (.7 + .65 * u(t), .7 + .65 * u(t), max(.01, 1 - u(t))))
    sway(root, 16)


def speech(size, tail, m, loc, parent):
    w, h = size
    rig = empty(loc, parent)
    box((w, .4, h), (0, 0, 0), m, .17, rig)
    x = tail * w * .28
    outline([(x - .16, -h / 2 + .06), (x + .16, -h / 2 + .06), (x + tail * .2, -h / 2 - .26)],
            .2, m, .03, rig)
    return rig


def message(color):
    """Contact: somebody is typing an answer."""
    root = empty((0, 0, .1))
    rig = speech((2.2, 1.35), -1, mat(color, .15), (0, 0, 0), root)
    for i in range(3):
        m = mat(WHITE, .5)
        d = ball(.16, (-.52 + i * .52, -.22, 0), m, rig)
        c = .15 + i * .12
        f = lambda t, c=c: max(bump(t * 2 % 1, c, .2), 0)
        anim(d, "location", lambda t, f=f: .24 * f(t), 2)
        anim_glow(m, lambda t, f=f: .3 + 1.2 * f(t))
    sway(root, 14)


def chatbot(color):
    """AI chatbot: question and answer alternate."""
    root = empty((0, 0, 0))
    ask = speech((1.5, .8), -1, mat(GREY, .1), (-.45, .1, .72), root)
    answer = speech((1.75, 1.0), 1, mat(color, .15), (.35, -.1, -.45), root)
    for k, w in enumerate((1.0, .65)):
        box((w, .05, .1), (-.55 + w / 2, -.21, .13 - k * .25), mat(WHITE, .6), .02, ask)
    for k, w in enumerate((1.25, 1.05, .7)):
        o = box((w, .05, .1), (0, -.21, .27 - k * .26), mat(DARK, 0), .02, answer)
        a = .42 + k * .09

        def grow(t, a=a):
            return max(ease(t, a, a + .1), .001)
        anim(o, "scale", lambda t, g=grow: (g(t),) + (min(1, g(t) * 12),) * 2)
        anim(o, "location", lambda t, g=grow, w=w: -.62 + w / 2 * g(t), 0)
    for rig, a in ((ask, .04), (answer, .3)):
        anim(rig, "scale", lambda t, a=a:
             (max(.001, window(t, a, .88, .09) + .1 * bump(t, a + .09, .05)),) * 3)


def snake(color):
    """Snake: the classic grid game on a closed route."""
    root = empty((0, 0, -.1))
    n, s = 6, .4
    dark, light = mat("#1b1e28", rough=.5), mat("#282c3a", rough=.5)
    at = lambda c, r, z=.2: Vector(((c - 2.5) * s, (r - 2.5) * s, z))
    for c in range(n):
        for r in range(n):
            box((s * .95, s * .95, .1), at(c, r, 0), light if (c + r) % 2 else dark, .02, root)
    route = [(c, 0) for c in range(6)] + [(5, 1), (5, 2), (4, 2), (3, 2), (3, 3), (4, 3), (5, 3),
             (5, 4), (5, 5), (4, 5), (3, 5), (2, 5), (1, 5), (0, 5), (0, 4), (1, 4), (1, 3), (0, 3),
             (0, 2), (0, 1)]
    count = len(route)

    def pos(u):
        k = int(math.floor(u))
        return at(*route[k % count]).lerp(at(*route[(k + 1) % count]), u - k)
    for i in range(8):
        m = mat(color, .45 if i == 0 else .15)
        o = box((.34 - i * .012,) * 2 + (.32,), (0, 0, 0), m, .09, root)
        anim(o, "location", lambda t, i=i: pos(t * count - i * .85 + count))
        if i == 0:
            for sx in (-1, 1):
                ball(.05, (sx * .09, -.12, .17), mat(WHITE, 1), o)
    for goal in (9, 19):
        apple = ball(.15, at(*route[goal], .24), mat(RED, .6), root)
        eaten = goal / count
        anim(apple, "scale", lambda t, e=eaten:
             (max(.001, 1 - window((t - e + .1) % 1, .08, .45, .05)),) * 3)
    root.rotation_euler[2] = .3


def weather(color):
    """Weather app: sun, cloud and rain."""
    root = empty((0, 0, .1))
    sun = empty((.55, .4, .5), root)
    gold = mat(AMBER, .7)
    ball(.45, (0, 0, 0), gold, sun)
    for k in range(8):
        a = tau * k / 8
        rod((.58 * cos(a), 0, .58 * sin(a)), (.76 * cos(a), 0, .76 * sin(a)), .05, gold, sun)
    anim(sun, "rotation_euler", lambda t: tau / 4 * t, 1)
    cloud = empty(parent=root)
    white = mat(WHITE, .12, rough=.6)
    for x, z, r in ((-.65, 0, .36), (-.2, .22, .5), (.35, .1, .42), (.72, -.04, .3), (0, -.08, .36)):
        ball(r, (x, 0, z), white, cloud)
    anim(cloud, "location", lambda t: .09 * sin(tau * t), 0)
    drop = mat(color, .8)
    for k in range(7):
        x = -.72 + k * .24
        o = cyl(.045, .2, (x, 0, 0), drop, .02, root, r2=.02)
        u = lambda t, s=(k * .43) % 1: (t * 3 + s) % 1
        anim(o, "location", lambda t, u=u: -.4 - .85 * u(t), 2)
        anim(o, "scale", lambda t, u=u: (max(.01, sin(pi * u(t)) ** .5),) * 3)


def callibot(parent, color):
    """Small two-wheeled classroom robot, driving towards +X."""
    rig = empty(parent=parent)
    box((.8, .56, .3), (0, 0, .3), mat(color, .15), .1, rig)
    box((.46, .46, .34), (-.02, 0, .64), mat(WHITE, .1), .1, rig)
    box((.05, .36, .2), (.22, 0, .65), mat("#0c0d12", rough=.1), .02, rig)
    for y in (-.09, .09):
        ball(.05, (.25, y, .66), mat("#22d3ee", 3), rig)
    rod((-.02, 0, .8), (-.02, 0, 1.0), .02, mat(GREY), rig)
    ball(.06, (-.02, 0, 1.03), mat(AMBER, 2), rig)
    for y in (-.33, .33):
        w = empty((0, y, .22), rig)
        cyl(.22, .12, (0, 0, 0), mat(DARK, rough=.6), .03, w, (pi / 2, 0, 0))
        for k in range(3):
            box((.34, .13, .05), (0, 0, 0), mat(GREY), .01, w).rotation_euler[1] = pi * k / 3
        anim(w, "rotation_euler", lambda t: tau * 5 * t, 1)
    return rig


def drive(rig, ax, ay):
    """Figure-eight course (lemniscate of Gerono)."""
    path = lambda t: Vector((ax * sin(tau * t), ay * sin(2 * tau * t), 0))
    anim(rig, "location", path)
    n, last, table = frames(), None, []
    for f in range(n):
        d = path((f + .5) / n) - path((f - .5) / n)
        a = math.atan2(d.y, d.x)
        if last is not None:
            a = last + (a - last + pi) % tau - pi
        table.append(a)
        last = a
    anim(rig, "rotation_euler", lambda t: table[round(t * n)], 2)


def cone(loc, parent, scale=1.0):
    rig = empty(loc, parent)
    rig.scale = (scale,) * 3
    box((.4, .4, .05), (0, 0, .025), mat(ORANGE, .2), .02, rig)
    cyl(.15, .4, (0, 0, .25), mat(ORANGE, .3), .01, rig, r2=.03)
    cyl(.115, .09, (0, 0, .26), mat(WHITE, .4), .005, rig, r2=.09)


def robot(color):
    """Callibot course: the robot drives a figure eight around cones."""
    root = empty((0, 0, -.45))
    cyl(1.5, .08, (0, 0, -.05), mat("#20232e", rough=.5), .03, root)
    drive(callibot(root, color), 1.1, .62)
    for x in (-.62, .62):
        cone((x, 0, 0), root, .6)


def database(color):
    """School database: records are written into the layers."""
    root = empty((0, 0, 0))
    for i in range(3):
        rig = empty(parent=root)
        m = mat(color, .12)
        cyl(.92, .5, (0, 0, 0), m, .1, rig)
        torus(.925, .022, (0, 0, 0), mat(WHITE, .5), rig)
        z = -.62 + i * .62
        anim(rig, "location", lambda t, z=z, i=i: z + (i - 1) * .22 * window(t, .15, .7, .14), 2)
        anim_glow(m, lambda t, c=.32 + (2 - i) * .13: .12 + .8 * bump(t, c, .1))
    for k in range(3):
        r = ball(.1, (0, 0, 0), mat(AMBER, 2.5), root)
        orbit = lambda t, k=k: tau * (t + k / 3)
        anim(r, "location", lambda t, o=orbit, k=k:
             (1.28 * cos(o(t)), 1.28 * sin(o(t)), .5 * sin(o(t) + k)))


# ── Wide stage scenes ──────────────────────────────────────────────────────

def stage(color):
    bpy.ops.mesh.primitive_plane_add(size=160, location=(0, 0, 0))
    finish(bpy.context.object, mat("#0d0e14", rough=.55), 0)
    lamp("AREA", (-3.5, 2.5, 2.6), 90, 4, color)


def stage_materials(color):
    """Worksheets leave the folder and settle into tidy piles."""
    stage(color)
    colors = [color, ORANGE, GREEN]
    paper, ink = mat(WHITE, .06, rough=.6), mat(GREY, 0)
    for i, x in enumerate((-1.5, 0, 1.5)):
        box((1.15, 1.5, .1), (x, 0, .06), mat(colors[i], .2), .04)
        for k in range(5):
            rig = empty()
            box((.98, 1.3, .035), (0, 0, 0), paper, .01, rig)
            box((.5, .09, .01), (-.18, .48, .02), mat(colors[i], .5), .002, rig)
            for l in range(5):
                box((.74 - .25 * (l == 4), .035, .01), (-.06 - .125 * (l == 4) + .05, .28 - l * .16, .02),
                    ink, .002, rig)
            z, a = .14 + k * .055, .03 + (k * 3 + i) * .034
            turn = .05 * sin(k * 2.4 + i)

            def place(t, x=x, z=z, a=a, i=i):
                h = 1 - window(t, a, .84, .13)
                return (x * (1 - .25 * h), .9 * h, z + 2.7 * h)
            anim(rig, "location", place)
            anim(rig, "rotation_euler", lambda t, a=a, turn=turn, i=i: (
                .9 * (1 - window(t, a, .84, .13)), .5 * (i - 1) * (1 - window(t, a, .84, .13)),
                turn + .8 * (1 - window(t, a, .84, .13))))
            anim(rig, "scale", lambda t, a=a: (max(.001, min(1, 2.2 * window(t, a, .84, .13))),) * 3)
    pencil = empty((2.35, -.35, .1))
    pencil.rotation_euler = (0, pi / 2, 1.9)
    cyl(.07, 1.2, (0, 0, 0), mat(AMBER, .2), .005, pencil)
    cyl(.07, .2, (0, 0, .7), mat("#e8c9a0"), 0, pencil, r2=.012)


def stage_projects(color):
    """The classroom robot drives its figure-eight course."""
    stage(color)
    root = empty()
    line = mat(color, 1.4)
    pts = [(1.75 * sin(tau * k / 96), 1.0 * sin(2 * tau * k / 96), .012) for k in range(97)]
    for a, b in zip(pts, pts[1:]):
        rod(a, b, .02, line, root)
    bot = callibot(root, color)
    bot.scale = (1.15,) * 3
    drive(bot, 1.75, 1.0)
    for x in (-1.05, 1.05):
        cone((x, 0, 0), root, 1.2)
    for x, y, h, c in ((-2.5, 1.7, .7, BLUE), (-1.9, 1.9, .45, ORANGE), (2.5, 1.7, .55, GREEN),
                       (0, 2.0, .9, PURPLE)):
        box((.55, .55, h), (x, y, h / 2), mat(c, .15), .07, root)


def stage_videos(color):
    """A tutorial plays: the timeline runs while the code writes itself."""
    stage(color)
    root = empty((0, 0, 1.45))
    box((3.5, .16, 2.15), (0, 0, 0), mat(DARK, metal=.5), .1, root)
    box((3.3, .04, 1.95), (0, -.08, 0), mat("#0a0b10", rough=.2), .04, root)
    box((.4, .3, .5), (0, .1, -1.2), mat(DARK, metal=.5), .05, root)
    box((1.4, .8, .07), (0, .05, -1.41), mat(DARK, metal=.5), .03, root)
    rows = [(0, .7, color), (.25, 1.1, BLUE), (.5, .8, GREEN), (.5, 1.2, AMBER), (.25, .6, BLUE)]
    for k, (indent, w, c) in enumerate(rows):
        o = box((w, .04, .1), (0, -.13, .7 - k * .22), mat(c, .9), .03, root)
        a = .06 + k * .13

        def grow(t, a=a):
            return max(.001, ease(t, a, a + .12) - ease(t, .92, .99))
        anim(o, "scale", lambda t, g=grow: (g(t),) + (min(1, g(t) * 12),) * 2)
        anim(o, "location", lambda t, g=grow, w=w, i=indent: -1.45 + i + w / 2 * g(t), 0)
    play = empty((.85, -.3, .2), root)
    cyl(.5, .16, (0, 0, 0), mat(color, .5), .05, play, (pi / 2, 0, 0))
    outline([(-.14, -.21), (-.14, .21), (.23, 0)], .1, mat(WHITE, .9), .02, play).location = (0, -.12, 0)
    anim(play, "scale", lambda t: (1 + .06 * sin(tau * 2 * t),) * 3)
    box((3.0, .04, .05), (0, -.13, -.78), mat(GREY, .1), .02, root)
    bar = box((3.0, .06, .07), (0, -.14, -.78), mat(color, 1.6), .02, root)
    knob = ball(.08, (0, -.17, -.78), mat(WHITE, 1), root)
    progress = lambda t: max(.001, t / .92 if t < .92 else 1 - ease(t, .92, .995))
    anim(bar, "scale", lambda t: (progress(t), 1, 1))
    anim(bar, "location", lambda t: -1.5 + 1.5 * progress(t), 0)
    anim(knob, "location", lambda t: -1.5 + 3 * progress(t), 0)


# name: (builder, colour, seconds). Colours mirror lib/accents.ts.
CARDS = {
    "blocks": (blocks, ORANGE, 4), "phone": (phone, PURPLE, 4), "browser": (browser, BLUE, 4),
    "tree": (tree, GREEN, 4), "bits": (bits, ORANGE, 4), "sorting": (sorting, PURPLE, 6),
    "chip": (chip, AMBER, 4), "network": (network, BLUE, 4), "lock": (lock, RED, 4),
    "society": (society, GREEN, 4), "stack": (stack, ORANGE, 5), "hanoi": (hanoi, PURPLE, 8),
    "automaton": (automaton, AMBER, 4), "server": (server, BLUE, 4), "globe": (globe, GREEN, 4),
    "book": (book, BLUE, 4), "heart": (heart, GREEN, 3), "message": (message, ORANGE, 3),
    "webpage": (browser, RED, 4), "snake": (snake, BLUE, 6), "weather": (weather, GREEN, 4),
    "robot": (robot, PURPLE, 5), "database": (database, ORANGE, 4), "chatbot": (chatbot, AMBER, 4),
}
STAGES = {
    "stage-materials": (stage_materials, BLUE, 6), "stage-projects": (stage_projects, PURPLE, 6),
    "stage-videos": (stage_videos, RED, 6),
}


# ── Rendering ──────────────────────────────────────────────────────────────

def lamp(kind, loc, energy, size=2.0, color=WHITE, target=(0, 0, 0)):
    data = bpy.data.lights.new("lamp", kind)
    data.energy, data.color = energy, linear(color)[:3]
    if kind == "AREA":
        data.size = size
    o = bpy.data.objects.new("lamp", data)
    bpy.context.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()


def setup(color, seconds, wide):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.frame_start, s.frame_end = 1, seconds * FPS
    r = s.render
    r.engine, r.fps = "BLENDER_EEVEE_NEXT", FPS
    r.resolution_x, r.resolution_y = (1120, 770) if wide else (320, 320)
    r.film_transparent = True  # saved as RGB, so transparent becomes pure black
    r.image_settings.file_format, r.image_settings.color_mode = "PNG", "RGB"
    s.eevee.taa_render_samples = 24
    s.eevee.use_raytracing = wide
    s.view_settings.view_transform = "Khronos PBR Neutral"
    s.world = bpy.data.worlds.new("world")
    s.world.use_nodes = True
    nodes = s.world.node_tree.nodes
    nodes.clear()
    background = nodes.new("ShaderNodeBackground")
    background.inputs["Color"].default_value = (.5, .55, .7, 1)
    background.inputs["Strength"].default_value = .06 if wide else .35
    s.world.node_tree.links.new(background.outputs[0],
                                nodes.new("ShaderNodeOutputWorld").inputs["Surface"])

    cam = bpy.data.cameras.new("camera")
    o = bpy.data.objects.new("camera", cam)
    s.collection.objects.link(o)
    s.camera = o
    target = Vector((0, .1, .75)) if wide else Vector((0, 0, 0))
    o.location = Vector((.6, -7.6, 4.0)) if wide else Vector((2.6, -6.9, 3.3))
    cam.lens = 46 if wide else 88
    o.rotation_euler = (target - o.location).to_track_quat("-Z", "Y").to_euler()

    k = 1.6 if wide else 1
    lamp("AREA", (-3.2, -4, 5), 420 * k, 3)
    lamp("AREA", (4, -2.5, 1.5), 110 * k, 3)
    lamp("AREA", (1.5, 4, 3.5), 160 if wide else 420, 2.5, color)


def main():
    p = argparse.ArgumentParser()
    root = Path(__file__).resolve().parent.parent
    p.add_argument("--out", type=Path, default=root / "public" / "3d")
    p.add_argument("--scenes", default="")
    p.add_argument("--still", type=float, help="only write one PNG at this fraction of the loop")
    p.add_argument("--blend", type=Path, help="also save each scene as an editable .blend here")
    args = p.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    catalogue = CARDS | STAGES
    names = args.scenes.split(",") if args.scenes else list(catalogue)
    args.out.mkdir(parents=True, exist_ok=True)

    for name in names:
        build, color, seconds = catalogue[name]
        wide = name in STAGES
        setup(color, seconds, wide)
        build(color)
        s = bpy.context.scene
        if args.blend:
            args.blend.mkdir(parents=True, exist_ok=True)
            bpy.ops.wm.save_as_mainfile(filepath=str((args.blend / f"{name}.blend").resolve()),
                                        compress=True, copy=True)
        poster_frame = 1 + int(.6 * s.frame_end)
        if args.still is not None:
            s.frame_set(1 + int(args.still * s.frame_end))
            s.render.filepath = str((args.out / f"{name}.png").resolve())
            bpy.ops.render.render(write_still=True)
            continue
        with tempfile.TemporaryDirectory() as tmp:
            s.render.filepath = f"{tmp}/"
            bpy.ops.render.render(animation=True)
            ffmpeg = ["ffmpeg", "-nostdin", "-v", "error", "-y"]
            subprocess.run(ffmpeg + [
                "-framerate", str(FPS), "-i", f"{tmp}/%04d.png",
                "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
                "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                "-c:v", "libx264", "-preset", "veryslow", "-crf", "25", "-movflags", "+faststart",
                str(args.out / f"{name}.mp4")], check=True)
            subprocess.run(["cwebp", "-quiet", "-q", "82", f"{tmp}/{poster_frame:04d}.png",
                            "-o", str(args.out / f"{name}.webp")], check=True)
        print("DONE", name, flush=True)


main()
