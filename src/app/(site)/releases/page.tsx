import { permanentRedirect } from "next/navigation";

/** La liste des sorties a rejoint « Albums et EP ». */
export default function Page() {
  permanentRedirect("/albums");
}
