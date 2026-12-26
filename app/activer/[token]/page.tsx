import { ActivateAccountForm } from "@/components/auth/ActivateAccountForm";
import { activationCopy } from "@/components/auth/copy";
import { peekActivation } from "@/app/actions/activation";

export const instant = false;

export const metadata = {
  title: activationCopy.title,
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ token: string }>;
};

export default async function ActiverPage({ params }: PageProps) {
  const { token } = await params;
  const peek = await peekActivation(token);

  return <ActivateAccountForm token={token} valid={peek.valid} />;
}