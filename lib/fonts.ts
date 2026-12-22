import { GeistPixelSquare } from "geist/font/pixel"
import { GeistSerif } from "geist/font/serif"
import { Geist, Geist_Mono } from "next/font/google"

import { cn } from "@/lib/utils"

/** Geist: body text and headings (`font-sans`, `font-heading`). shadcn's default sans. */
export const fontSans = Geist({ subsets: ["latin"], variable: "--font-sans" })

/** Geist Mono: code, ids, figures (`font-mono`). shadcn's default mono. */
export const fontMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" })

/** Geist Serif: editorial accents, quotes, long-form (`font-serif`). Use sparingly. */
export const fontSerif = GeistSerif

/** Geist Pixel: display and decoration only (`font-pixel`), never body text. */
export const fontPixel = GeistPixelSquare

/** Put on <html>: `<html className={cn(fontVariables, "antialiased")}>`. */
export const fontVariables = cn(
  fontSans.variable,
  fontMono.variable,
  fontSerif.variable,
  fontPixel.variable
)
