"use client";
// import EnquiryCard from "@/components/Enquiry/card";
// import SearchPage from "@/components/Search/search";
// import Header from "@/components/header";
// import {
//   Accordion,
//   AccordionContent,
//   AccordionItem,
//   AccordionTrigger,
// } from "@/components/ui/accordion";
// import { getSellerList, getUser, getUserEnquiries } from "@/services/user";
// import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.push("/crm/buyers/dailytasks");
  }, []);

  return <div className="w-full bg-black"> </div>;
}
