import { createFileRoute } from "@tanstack/react-router";
import { Offlane } from "@/components/offlane";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <Offlane />;
}
