import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { useState,useEffect } from "react";

export function InputOtp() {
    

  return (
     <InputOTP maxLength={6}>
      <InputOTPGroup>
        <InputOTPSlot index={0} 
        className="h-14 w-12 text-xl rounded-lg focus:border-amber-500 border-amber-600 focus:ring-0"  />      
      </InputOTPGroup>
     

      <InputOTPGroup>
        <InputOTPSlot index={1}
        className="h-14 w-12 text-xl rounded-lg border-amber-600"  />      
      </InputOTPGroup>
      {/* <InputOTPSeparator className="w-6 h-1 bg-zinc-700 rounded-full mx-2" /> */}

      
      <InputOTPGroup>
        <InputOTPSlot index={2}
        className="h-14 w-12 text-xl rounded-lg border-amber-600"  />      
      </InputOTPGroup>
     
      
      <InputOTPGroup>
        <InputOTPSlot index={3}
        className="h-14 w-12 text-xl rounded-lg border-amber-600"  />      
      </InputOTPGroup>
    

      <InputOTPGroup>
        <InputOTPSlot index={4}
        className="h-14 w-12 text-xl rounded-lg border-amber-600"  />      
      </InputOTPGroup>
     

      
      <InputOTPGroup>
        <InputOTPSlot index={5} 
        className="h-14 w-12 text-xl rounded-lg border-amber-600" />      
      </InputOTPGroup>
     

     


    </InputOTP>
  )
}
