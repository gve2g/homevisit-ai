import { useCallback, useEffect, useState } from "react";
import type { CountryCode } from "../types/provider";
import { getRegionInfo } from "../data/regions";

export type AppRoute =
  | { page: "directory"; country: CountryCode; region: string }
  | { page: "provider"; providerId: string }
  | { page: "guides" }
  | { page: "for-agencies" }
  | { page: "about" }
  | { page: "legal" };

export function parseRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, "") || "/";
  const parts = clean.split("/").filter(Boolean);

  if (parts.length === 0) {
    return { page: "directory", country: "US", region: "" };
  }

  const first = parts[0].toLowerCase();

  if (first === "us") {
    const region = parts[1] ? parts[1].toUpperCase() : "";
    return { page: "directory", country: "US", region };
  }

  if (first === "ca") {
    const region = parts[1] ? parts[1].toUpperCase() : "";
    return { page: "directory", country: "CA", region };
  }

  if (first === "provider" && parts[1]) {
    return { page: "provider", providerId: decodeURIComponent(parts[1]) };
  }

  if (first === "guides") return { page: "guides" };
  if (first === "for-agencies") return { page: "for-agencies" };
  if (first === "about") return { page: "about" };
  if (first === "legal") return { page: "legal" };

  return { page: "directory", country: "US", region: "" };
}

export function buildDirectoryPath(country: CountryCode, region?: string): string {
  const base = country === "CA" ? "/ca" : "/us";
  return region ? `${base}/${region.toUpperCase()}` : base;
}

export function useRoute() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    if (to !== window.location.pathname) {
      window.history.pushState({}, "", to);
      setPathname(to);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const route = parseRoute(pathname);

  // Keep page <title> and <meta name="description"> synced with route
  useEffect(() => {
    let title = "homevisit.ai — US & Canada Home Health & Care Directory";
    let description =
      "Search 12,400+ Medicare-certified US home health agencies and Canadian provincial & private-pay home care providers across all 50 states and 13 provinces & territories.";

    if (route.page === "directory") {
      const regionInfo = route.region ? getRegionInfo(route.country, route.region) : undefined;
      if (route.country === "US") {
        title = regionInfo
          ? `${regionInfo.name} Home Health Agencies — Medicare-Certified | homevisit.ai`
          : "United States Home Health Directory — 12,400+ CMS Agencies | homevisit.ai";
        description = regionInfo
          ? `Compare Medicare-certified home health agencies in ${regionInfo.name} using live CMS quality ratings, nursing & therapy services, and official Care Compare links.`
          : "Search live Medicare-certified home health care agencies across all 50 US states & DC with CMS quality star ratings and clinical outcome metrics.";
      } else {
        title = regionInfo
          ? `${regionInfo.name} Home Care Directory — Public & Private-Pay | homevisit.ai`
          : "Canada Home Care Directory — All 13 Provinces & Territories | homevisit.ai";
        description = regionInfo
          ? `Find provincial home care intake offices, non-profit visiting nurses, and private-pay home care agencies in ${regionInfo.name}, Canada.`
          : "Browse provincial public home care programs and private-pay home care providers across all 13 Canadian provinces and territories.";
      }
    } else if (route.page === "provider") {
      title = `Provider Profile (${route.providerId}) | homevisit.ai`;
    } else if (route.page === "guides") {
      title = "US & Canada Home Care Guides — Medicare & Provincial Care | homevisit.ai";
      description =
        "Practical, neutral guides to navigating US Medicare home health benefits, Canadian provincial home care intake, and evaluating home care agencies.";
    } else if (route.page === "for-agencies") {
      title = "List or Feature Your Home Care Agency | homevisit.ai";
      description =
        "Transparent flat-fee featured placement and directory listing submissions for US and Canadian home health agencies. Zero per-lead fees.";
    } else if (route.page === "about") {
      title = "About & Data Methodology | homevisit.ai";
    } else if (route.page === "legal") {
      title = "Legal Disclaimers, Privacy Policy & Terms | homevisit.ai";
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", description);
    }
  }, [route]);

  return { route, pathname, navigate };
}
