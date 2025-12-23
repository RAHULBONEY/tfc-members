import React from "react"
import PhoneInput from "react-phone-number-input"
import "react-phone-number-input/style.css"
// import { cn } from "@/lib/utils"

export default function ShadcnPhoneInput({ value, onChange, className }) {
  return (
    <PhoneInput
      placeholder="Enter phone number"
      defaultCountry="IN"
      value={value}
      onChange={onChange}
      className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background
        placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 
        focus-visible:ring-ring focus-visible:ring-offset-2 ${className || ""}`}
    />
  )
}
