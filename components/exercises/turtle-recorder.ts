const recorded = ["forward", "back", "left", "right", "goto", "setx", "sety", "setheading", "home", "penup", "pendown", "circle", "position", "xcor", "ycor", "heading", "isdown"]
const aliases: Record<string, string> = { fd: "forward", bk: "back", backward: "back", lt: "left", rt: "right", setpos: "goto", setposition: "goto", seth: "setheading", up: "penup", pu: "penup", down: "pendown", pd: "pendown", pos: "position" }
// These change only how a drawing looks.
const ignored = ["color", "pencolor", "fillcolor", "pensize", "width", "speed", "hideturtle", "ht", "showturtle", "st", "shape", "shapesize", "begin_fill", "end_fill", "bgcolor", "dot", "stamp", "write", "clear", "reset", "done", "mainloop", "exitonclick", "tracer", "update", "title", "setup", "delay", "colormode", "screensize"]

/** Marks a line of output that describes a drawn line instead of printed text. */
export const LINE_MARK = "\u0001"

/** Python module "turtle" that writes down every line as "x1 y1 x2 y2". */
export const turtleRecorder = `
import math

class Turtle:
    def __init__(self, *args, **options):
        self._x = 0.0
        self._y = 0.0
        self._angle = 0.0
        self._down = True

    def _move(self, x, y):
        if self._down:
            print("${LINE_MARK}" + " ".join([str(round(v, 3)) for v in [self._x, self._y, x, y]]))
        self._x = x
        self._y = y

    def forward(self, distance):
        a = math.radians(self._angle)
        self._move(self._x + math.cos(a) * distance, self._y + math.sin(a) * distance)

    def back(self, distance):
        self.forward(-distance)

    def left(self, angle):
        self._angle = self._angle + angle

    def right(self, angle):
        self._angle = self._angle - angle

    def goto(self, x, y=None):
        if y is None:
            x, y = x
        self._move(x, y)

    def setx(self, x):
        self._move(x, self._y)

    def sety(self, y):
        self._move(self._x, y)

    def setheading(self, angle):
        self._angle = angle

    def home(self):
        self._move(0.0, 0.0)
        self._angle = 0.0

    def penup(self):
        self._down = False

    def pendown(self):
        self._down = True

    def isdown(self):
        return self._down

    def circle(self, radius, extent=360, steps=None):
        count = steps or 36
        part = extent / count
        length = 2 * radius * math.sin(math.radians(part / 2))
        self.left(part / 2)
        for i in range(count):
            self.forward(length)
            self.left(part)
        self.right(part / 2)

    def position(self):
        return (self._x, self._y)

    def xcor(self):
        return self._x

    def ycor(self):
        return self._y

    def heading(self):
        return self._angle % 360
${Object.entries(aliases).map(([short, name]) => `
    def ${short}(self, *args):
        return self.${name}(*args)
`).join("")}${ignored.map((name) => `
    def ${name}(self, *args, **options):
        pass
`).join("")}
Pen = Turtle
_turtle = Turtle()

def Screen():
    return _turtle
${[...recorded, ...Object.keys(aliases)].map((name) => `
def ${name}(*args):
    return _turtle.${name}(*args)
`).join("")}${ignored.map((name) => `
def ${name}(*args, **options):
    pass
`).join("")}`
