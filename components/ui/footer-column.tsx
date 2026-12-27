"use client";
import { Mail, MapPin, BookOpen, GraduationCap, Video } from "lucide-react";
import { TextHoverEffect, FooterBackgroundGradient } from "@/components/ui/hover-footer";
import { familyPages, familyPath } from "@/content/families";
import { TEACHER_MAIL, url } from "@/lib/url";

const footerLinks = [
  {
    title: "Lernen",
    links: [
      { label: "Lernpfade", href: "/lernpfade/" },
      { label: "Üben", href: "/ueben/" },
      { label: "Labor", href: "/labor/" },
      { label: "Materialien", href: "/#materialien" },
      { label: "Lernvideos", href: "/#lernvideos" },
      { label: "Projekte", href: "/#projekte" },
    ],
  },
  {
    title: "Lehrpläne",
    links: [
      { label: "Klasse 5/6", href: "/lehrplaene/#klasse-5-6" },
      { label: "Klasse 7/8", href: "/lehrplaene/#klasse-7-8" },
      { label: "Klasse 9/10", href: "/lehrplaene/#klasse-9-10" },
      { label: "Oberstufe", href: "/lehrplaene/#oberstufe" },
    ],
  },
  {
    title: "Familien",
    links: [
      { label: "Für Eltern", href: "/#eltern" },
      { label: "Häufige Fragen", href: "/#fragen" },
      ...familyPages.map((page) => ({ label: page.name, href: familyPath(page.code), lang: page.code })),
    ],
  },
  {
    title: "Lehrkräfte",
    links: [
      { label: "Für den Unterricht", href: "/unterricht/" },
      { label: "Arbeitsblätter", href: "/arbeitsblatt/" },
      { label: "Werkzeuge", href: "/#programmieren" },
      { label: "Inhalte verwalten", href: "/verwaltung/" },
    ],
  },
];

const contactInfo = [
  { icon: Mail, text: "Herr Cabrera", href: TEACHER_MAIL },
  { icon: MapPin, text: "Elisabeth-Selbert-Gesamtschule, Bonn" },
];

const socialLinks = [
  { icon: BookOpen, label: "Materialien", href: "/#materialien" },
  { icon: GraduationCap, label: "Projekte", href: "/#projekte" },
  { icon: Video, label: "Lernvideos", href: "/#lernvideos" },
];

export default function Footer4Col() {
  return (
    <footer className="bg-[#0F0F11]/60 relative h-fit rounded-3xl overflow-hidden m-4 md:m-8 border border-white/5">
      <div className="max-w-7xl mx-auto px-5 pt-10 sm:px-8 sm:pt-14 pb-6 z-40 relative">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr] pb-12">
          {/* Brand */}
          <div className="col-span-2 flex flex-col space-y-4 lg:col-span-1">
            <div className="flex items-center gap-2">
              <span className="text-[#3ca2fa] text-3xl font-extrabold">&lt;/&gt;</span>
              <span className="text-white text-xl font-bold">ESG Informatik</span>
            </div>
            <p className="text-base leading-relaxed text-muted-foreground">
              Lehrpläne, Übungen, Projekte und Lernvideos für den Informatikunterricht bei Herrn Cabrera an der Elisabeth-Selbert-Gesamtschule Bonn.
            </p>
            <div className="-ml-3 flex pt-2">
              {socialLinks.map(({ icon: Icon, label, href }) => (
                <a key={label} href={url(href)} aria-label={label} className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-[#3ca2fa]">
                  <Icon size={20} />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {footerLinks.map((section) => (
            <div key={section.title}>
              <h2 className="text-white text-base font-semibold mb-5">{section.title}</h2>
              <ul className="space-y-1">
                {section.links.map((link) => (
                  <li key={link.label} className="relative">
                    <a href={url(link.href)} lang={"lang" in link ? link.lang : undefined} className="flex min-h-9 items-center gap-2 text-base text-muted-foreground transition-colors hover:text-[#3ca2fa]">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <hr className="border-t border-white/10 my-6" />

        <div className="flex flex-col md:flex-row justify-between items-center text-base gap-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {contactInfo.map(({ icon: Icon, text, href }) => (
              <div key={text} className="flex items-center gap-2 text-muted-foreground">
                <Icon size={15} className="text-[#3ca2fa] shrink-0" />
                {href
                  ? <a href={href} className="hover:text-[#3ca2fa] transition-colors">{text}</a>
                  : <span>{text}</span>
                }
              </div>
            ))}
          </div>
          <p className="text-muted-foreground">&copy; {new Date().getFullYear()} Informatik an der ESG</p>
        </div>
      </div>

      {/* Neon Informatik text */}
      <div className="lg:flex hidden h-[15rem] -mt-24 -mb-16">
        <TextHoverEffect text="esg" className="z-50" />
      </div>

      <FooterBackgroundGradient />
    </footer>
  );
}
