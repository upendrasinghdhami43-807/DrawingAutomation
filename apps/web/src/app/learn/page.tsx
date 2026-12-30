import { TopicMap } from "@/features/catalog/TopicMap";
import { isManualEnabled } from "@/lib/manualPages";

export const dynamic = "force-dynamic";

export default function LearnPage() {
  return <TopicMap showManual={isManualEnabled()} />;
}
