import { notFound } from "next/navigation";

import { Player } from "@/features/player/Player";
import { findDemo } from "@/lib/demo/lessons";

export default async function LessonPage({ params }: PageProps<"/lesson/[id]">) {
  const { id } = await params;
  if (!findDemo(id)) notFound();
  return <Player key={id} id={id} />;
}
