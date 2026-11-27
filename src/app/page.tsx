import { listPublicCases } from "@/lib/casebook";
import Landing from "@/components/Landing";

export default function Home() {
  return <Landing gameCase={listPublicCases()[0]} />;
}