import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "@tanstack/react-router";
import ResumeTemplateComponent from "../templates";
import { normalizeFontFamily } from "@/utils/fonts";
import {
  TEMPLATE_PREVIEW_WIDTH_PX,
  TEMPLATE_SNAPSHOT_ROOT_ATTRIBUTE,
  getTemplateById,
  isTemplatePreviewLocale,
  type TemplatePreviewLocale,
} from "@/lib/templatePreview";
import { initialResumeStateEn } from "@/config/initialResumeData";
import type { ResumeData } from "@/types/resume";

declare global {
  interface Window {
    __RESUME_DATA__?: Partial<ResumeData>;
  }
}

/**
 * Headless render viewer for programmatic PDF generation.
 * Mirrors IframeTemplateViewer, but the resume data is injected by the
 * driver through `window.__RESUME_DATA__` (a partial ResumeData merged over
 * the English sample state) instead of always using sample data, and the
 * page is allowed to flow to its natural height so Chromium can paginate
 * it into a real multi-page PDF. Sets data-render-ready="1" on the root
 * element once fonts have loaded.
 */
const RenderTemplateViewer = () => {
  const { id } = useParams({ from: "/app/render-template/$id" });
  const searchParams =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : null;
  const localeParam = searchParams?.get("locale");
  const locale: TemplatePreviewLocale = isTemplatePreviewLocale(localeParam)
    ? localeParam
    : "en";

  const template = useMemo(() => {
    return getTemplateById(id);
  }, [id]);

  const data = useMemo<ResumeData>(() => {
    const base = initialResumeStateEn;
    const injected: Partial<ResumeData> =
      (typeof window !== "undefined" ? window.__RESUME_DATA__ : undefined) ??
      {};
    return {
      ...base,
      ...injected,
      id: injected.id ?? `render-${template.id}`,
      templateId: template.id,
      basic: {
        ...base.basic,
        layout: template.basic.layout,
        ...(injected.basic ?? {}),
      },
      globalSettings: {
        ...base.globalSettings,
        themeColor: template.colorScheme.primary,
        sectionSpacing: template.spacing.sectionGap,
        paragraphSpacing: template.spacing.itemGap,
        pagePadding: template.spacing.contentPadding,
        ...(injected.globalSettings ?? {}),
      },
      menuSections: injected.menuSections ?? base.menuSections,
    } as ResumeData;
  }, [template]);

  const [ready, setReady] = useState(false);
  useEffect(() => {
    let done = false;
    const mark = () => {
      if (!done) {
        done = true;
        setReady(true);
      }
    };
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => setTimeout(mark, 50));
    } else {
      setTimeout(mark, 50);
    }
    const fallback = setTimeout(mark, 3000);
    return () => clearTimeout(fallback);
  }, []);

  const selectedFontFamily = normalizeFontFamily(
    data.globalSettings?.fontFamily
  );

  return (
    <div className="w-full bg-white">
      <div
        {...{ [TEMPLATE_SNAPSHOT_ROOT_ATTRIBUTE]: "" }}
        data-render-ready={ready ? "1" : "0"}
        className="bg-white relative mx-auto"
        style={{
          width: `${TEMPLATE_PREVIEW_WIDTH_PX}px`,
          minWidth: `${TEMPLATE_PREVIEW_WIDTH_PX}px`,
          fontFamily: selectedFontFamily,
          padding: `${template.spacing.contentPadding}px`,
        }}
      >
        <ResumeTemplateComponent data={data} template={template} />
      </div>
    </div>
  );
};

export default RenderTemplateViewer;
