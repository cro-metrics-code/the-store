import '@/app/globals.css';
import { env } from '@/env';
// import { getServerBootstrapData } from '@/lib/getServerBootstrapData';
// import { PHProvider } from '@/lib/posthog-provider';
import { Toaster } from '@/ui/shadcn/sonner';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { type Metadata } from 'next';
import Script from 'next/script';
import type { ReactNode } from 'react';
import localFont from 'next/font/local';
import { getProjectData } from '@coframe/sdk/server';
import { coframeConfig } from '@/coframe.config';
import { headers } from 'next/headers';
import { CoframeProvider } from '@coframe/sdk/react';
import { CoframeHooks } from '@/app/components/CoframeHooks';

const satoshi = localFont({
  display: 'swap',
  src: './fonts/Satoshi-Variable.woff2',
  weight: '300 900',
  variable: '--font-satoshi',
});

export const generateMetadata = async (): Promise<Metadata> => ({
  title: 'The Store - Best Store in the Universe',
  description: 'A demo e-commerce store for testing stuff',
  metadataBase: new URL(env.NEXT_PUBLIC_URL),
});

interface RootLayoutProps {
  children: ReactNode;
}

const RootLayout = async ({ children }: RootLayoutProps) => {
  // const bootstrapData = await getServerBootstrapData();

  // @coframe/sdk
  const headersList = await headers();
  const host =
    headersList.get('x-forwarded-host') ??
    headersList.get('host') ??
    'localhost';
  const proto = headersList.get('x-forwarded-proto') ?? 'https';
  // x-invoke-path is set by Next.js for the matched route
  const pathname = headersList.get('x-invoke-path') ?? '/';
  const currentUrl = `${proto}://${host}${pathname}`;
  const config = {
    ...coframeConfig,
    startTime: new Date().getTime(),
    currentUrl,
  };
  const projectData = await getProjectData({
    ...config,
    headers: headersList,
    includeProject: true,
    includeCSS: true,
  });
  const { project, personalizationHeaders, antiflickerCSS } = projectData ?? {};

  return (
    <html className={`h-full antialiased ${satoshi.variable}`} lang="en">
      <head>
        {/* Body mode hides the full page until Coframe reveal for backwards compatibility */}
        <style
          id="coframe-antiflicker"
          dangerouslySetInnerHTML={{
            __html: antiflickerCSS ?? '',
          }}
        />
        {/* Safety net: reveal the page if the SDK fails to initialize within 1s */}
        <script
          dangerouslySetInnerHTML={{
            __html: `setTimeout(function(){document.documentElement.style.setProperty('--cf-show','1');var s=document.getElementById('coframe-antiflicker');if(s&&s.parentNode)s.parentNode.removeChild(s);},1000);`,
          }}
        />
        <Script
          src="https://cdn.optimizely.com/js/5676359352057856.js"
          strategy="beforeInteractive"
        />
      </head>
      {/* <PHProvider bootstrapData={bootstrapData}> */}
      <body className="flex min-h-full flex-col">
        <CoframeProvider
          projectConfig={config}
          projectData={project ? { project, personalizationHeaders } : null}
        >
          <CoframeHooks />
          <div
            className="flex min-h-full flex-1 flex-col bg-white"
            vaul-drawer-wrapper=""
          >
            {children}
          </div>
          <Toaster position="top-center" offset={10} />
          <SpeedInsights />
          <Analytics />
        </CoframeProvider>
      </body>
      {/* </PHProvider> */}
    </html>
  );
};

export default RootLayout;
