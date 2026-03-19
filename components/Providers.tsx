"use client";
import dynamic from "next/dynamic";

const PrivyProviderNoSSR = dynamic(
  () =>
    import("@privy-io/react-auth").then((mod) => {
      const { PrivyProvider } = mod;
      const { PRIVY_APP_ID, PRIVY_CONFIG } = require("@/lib/privy");
      return function PrivyWrapper({ children }: { children: React.ReactNode }) {
        return (
          <PrivyProvider appId={PRIVY_APP_ID} config={PRIVY_CONFIG}>
            {children}
          </PrivyProvider>
        );
      };
    }),
  { ssr: false }
);

export function Providers({ children }: { children: React.ReactNode }) {
  return <PrivyProviderNoSSR>{children}</PrivyProviderNoSSR>;
}
