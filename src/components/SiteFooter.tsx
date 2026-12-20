"use client";

import Image from "next/image";
import { Download, MonitorIcon, PhoneIcon } from "lucide-react";
import svgPaths from "../../public/Desktop5/svg-45x3npa3b6";
import Link from "next/link";
import { CrossIcon } from "./icons/CrossIcon";
import { useParishContact } from "@/lib/api/parish-contact/use-parish-contact";

function InstagramIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path
        clipRule="evenodd"
        d={svgPaths.p24541b00}
        fill="#D6A64A"
        fillRule="evenodd"
      />
      <path d={svgPaths.p3e93a340} fill="#D6A64A" />
      <path
        clipRule="evenodd"
        d={svgPaths.p4146700}
        fill="#D6A64A"
        fillRule="evenodd"
      />
    </svg>
  );
}

export function SiteFooter() {
  const { contact } = useParishContact();

  return (
    <footer
      id="contato"
      className="
        footer-section
        relative
        overflow-hidden
        bg-[#18351E]
        text-[#F8F3EC]
      "
    >
      <div
        className="
          max-w-220
          mx-auto
          px-6
          pt-10
          pb-14
        "
      >
        {/* Marca */}

        <div
          className="
            flex
            flex-col
            items-center
            text-center
            mb-20
          "
        >
          <div className="mb-4">
            <CrossIcon width={14} height={28} fill="#D6A64A" />
          </div>

          <Link href="/" className="flex items-center gap-3 shrink-0">
            <Image src="/logo-footer.png" alt="" width={246} height={261} />
          </Link>
        </div>

        <div
          className="
            grid
            grid-cols-1
            md:grid-cols-3
            gap-20
            md:gap-12
            items-start
          "
        >
          {/* Secretaria */}

          <div className="w-full">
            <p
              className="
                text-[#D6A64A]
                uppercase
                tracking-widest
                text-sm
                mb-5
                text-center
                md:text-left
              "
            >
              Secretaria
            </p>

            {contact?.officeHours ? (
              <div className="text-[#F8F3EC]/80 leading-relaxed text-center md:text-left space-y-1">
                {contact.officeHours.split("\n").map((line, idx) => (
                  <p key={idx}>{line}</p>
                ))}
              </div>
            ) : (
              <p
                className="
                text-[#F8F3EC]/80
                leading-relaxed
                text-center
                md:text-left
              "
              >
                Terça a sexta-feira:
                <br />
                9h às 12h e 14h às 17h40
                <br />
                <br />
                Sábado: 8h às 12h
              </p>
            )}
          </div>

          {/* Endereço */}

          <div className="w-full">
            <p
              className="
                text-[#D6A64A]
                uppercase
                tracking-widest
                text-sm
                mb-5
                text-center
                md:text-left
              "
            >
              Endereço
            </p>

            <p
              className="
                text-[#F8F3EC]/80
                leading-relaxed
                text-center
                md:text-left
                whitespace-pre-line
              "
            >
              {contact?.address || "R. Edson dos Santos, 30\nMorro do Algodão\nCaraguatatuba - SP, 11671-180"}
            </p>
          </div>

          {/* Redes */}

          <div className="w-full">
            <p
              className="
                text-[#D6A64A]
                uppercase
                tracking-widest
                text-sm
                mb-5
                text-center
                md:text-left
              "
            >
              Redes Sociais
            </p>

            <div className="space-y-4 flex flex-col items-center md:items-start">
              {contact?.facebookUrl && (
                <a
                  href={contact.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    flex
                    items-center
                    gap-3
                    text-[#F8F3EC]/80
                    hover:text-[#D6A64A]
                    transition-colors
                  "
                >
                  <span
                    className="
                      size-8
                      rounded-full
                      border
                      border-[#D6A64A]
                      flex
                      items-center
                      justify-center
                      text-[#D6A64A]
                      font-bold
                    "
                  >
                    f
                  </span>
                  Facebook
                </a>
              )}

              {contact?.instagramUrl && (
                <a
                  href={contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    flex
                    items-center
                    gap-3
                    text-[#F8F3EC]/80
                    hover:text-[#D6A64A]
                    transition-colors
                  "
                >
                  <span
                    className="
                      size-8
                      rounded-full
                      border
                      border-[#D6A64A]
                      flex
                      items-center
                      justify-center
                      text-[#D6A64A]
                    "
                  >
                    <InstagramIcon />
                  </span>
                  Instagram
                </a>
              )}

              <a
                href={
                  contact?.whatsappUrl ||
                  (contact?.whatsapp
                    ? `https://wa.me/55${contact.whatsapp.replace(/\D/g, "")}`
                    : "https://wa.me/5512981705757")
                }
                target="_blank"
                rel="noopener noreferrer"
                className="
                  flex
                  items-center
                  gap-3
                  text-[#F8F3EC]/80
                  hover:text-[#D6A64A]
                  transition-colors
                "
              >
                <span
                  className="
                    size-8
                    rounded-full
                    border
                    border-[#D6A64A]
                    flex
                    items-center
                    justify-center
                    text-[#D6A64A]
                  "
                >
                  <PhoneIcon className="text-[#D6A64A]" size={14} />
                </span>
                {contact?.whatsapp || "(12) 98170-5757"}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* bottom */}

      <div
        className="
          
          border-t
          border-[#D6A64A]/30
          py-5
          text-center
        "
      >
        <div
          className="
            flex
            flex-col
            sm:flex-row
            gap-4
            items-center
            justify-between
            px-6
            max-w-220
            mx-auto
          "
        >
          <p
            className="
            text-[#F8F3EC]/50
            text-sm
          "
          >
            Copyright © 2026 Paróquia São José
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                window.dispatchEvent(new CustomEvent("open-pwa-notification-prompt"));
              }}
              className="text-[#eeca94] text-sm flex items-center gap-2 border border-[#D6A64A]/30 rounded-full px-5 py-2.5 hover:bg-[#D6A64A]/10 transition-colors cursor-pointer font-semibold"
            >
              <Download size={16} className="text-[#eeca94]" />Baixar Aplicativo
            </button>
            <a
              href="https://panel.paroquiasaojosecaragua.org.br"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#eeca94] text-sm flex items-center gap-2 border border-[#D6A64A]/30 rounded-full px-5 py-2.5 hover:bg-[#D6A64A]/10 transition-colors font-semibold"
            >
              <MonitorIcon size={16} className="text-[#eeca94]" />Abrir Painel
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
