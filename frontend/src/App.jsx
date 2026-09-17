import { useState, useEffect } from "react";
import Home from "./Home.jsx";
import Editor from "./Editor.jsx";
import CanvaEditor from "./CanvaEditor.jsx";
import FlyerTemplatesPage from "./FlyerTemplatesPage.jsx";
import { initBootstrapTooltips } from "./components/BootstrapTooltip.jsx";

export default function App() {
  useEffect(() => {
    const cleanup = initBootstrapTooltips();
    return () => {
      if (cleanup) cleanup();
    };
  }, []);

  const [view, setView] = useState("home"); // "home" | "editor" | "canva" | "flyers"
  const [homeTab, setHomeTab] = useState(() => {
    if (typeof window !== "undefined" && window.location.hash === "#canva") {
      return "canva";
    }
    return "home";
  });
  const [editorData, setEditorData] = useState({
    id: 1,
    siteName: "Untitled site",
    pageTitle: "Your page title",
    heroColor: "#2f3b40",
    heroImage: null,
    blocks: [],
    initialSiteBgColor: "#ffffff",
  });
  const [canvaData, setCanvaData] = useState(null);

  const openEditor = (data) => {
    setEditorData(data);
    setView("editor");
  };

  const openCanvaEditor = (data) => {
    setCanvaData(data);
    setView("canva");
  };

  const openFlyerTemplates = () => {
    setView("flyers");
  };

  if (view === "editor") {
    return (
      <Editor
        siteId={editorData?.id}
        onBack={() => setView("home")}
        initialSiteName={editorData.siteName}
        initialPageTitle={editorData.pageTitle}
        initialHeroColor={editorData.heroColor}
        initialHeroImage={editorData.heroImage}
        initialBlocks={editorData.blocks}
        initialSiteBgColor={editorData.initialSiteBgColor}
      />
    );
  }

  if (view === "canva") {
    return (
      <CanvaEditor
        onBack={() => {
          setHomeTab("canva");
          if (typeof window !== "undefined") {
            window.location.hash = "#canva";
          }
          setView("home");
        }}
        initialTemplate={canvaData}
      />
    );
  }

  if (view === "flyers") {
    return (
      <FlyerTemplatesPage
        onBack={() => setView("home")}
        onOpenCanvaEditor={openCanvaEditor}
      />
    );
  }

  return (
    <Home
      onOpenEditor={openEditor}
      onOpenCanvaEditor={openCanvaEditor}
      onOpenFlyerTemplates={openFlyerTemplates}
      initialPage={homeTab}
      onPageChange={setHomeTab}
    />
  );
}