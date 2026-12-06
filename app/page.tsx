import { headers } from "next/headers";
import WorshipApp from "../v15/components/worship-app";
export default async function Page() {
    const nonce = (await headers()).get("x-nonce") ?? undefined;
    return <WorshipApp nonce={nonce} />;
}
