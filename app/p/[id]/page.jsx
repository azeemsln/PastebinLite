"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function Page() {
    const [paste,setPaste]=useState(null);
    const [loading, setLoading] = useState(true);
    let data=null;
  const { id } = useParams();
  
  useEffect(()=>{
    async function fetchPaste() {
      try {
        const res = await fetch(`/api/pastes/${id}`);
        if (!res.ok) throw new Error("Not found");
        const data = await res.json();
        setPaste(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchPaste();
  }, [id]);

  if (loading) return <div>Loading...</div>;
  if (!paste) return <div>Paste not found or expired.</div>;
  return <div className="min-h-screen items-center justify-center ">Content: {paste.content}</div>;
}
