import { useEffect, useLayoutEffect, useState } from "react";
import { Drawer, Toast } from "@heroui/react";
import { BankIdePage } from "./features/bank-ide/BankIdePage";
import { getAppBreadcrumbs } from "./appBreadcrumbs";
import { NotFound } from "./components/ui/not-found";
import type { AppProfile } from "./features/auth/types";
import { WorkspaceDashboard } from "./features/workspace/WorkspaceDashboard";
import { InstagramSettingsPage } from "./features/instagram/InstagramSettingsPage";
import {
  ActivityHeatmapShowcaseSection,
  AccordionShowcaseSection,
  AIAgentActivityShowcaseSection,
  AIResponseShowcaseSection,
  AlertDialogShowcaseSection,
  AlertShowcaseSection,
  AutocompleteShowcaseSection,
  AvatarGroupShowcaseSection,
  AvatarShowcaseSection,
  BadgeShowcaseSection,
  BarChartShowcaseSection,
  BreadcrumbsShowcaseSection,
  ButtonGroupShowcaseSection,
  ButtonShowcaseSection,
  CalendarShowcaseSection,
  CardShowcaseSection,
  ChartsShowcaseSection,
  ChatShowcaseSection,
  CheckboxGroupShowcaseSection,
  CheckboxShowcaseSection,
  ChipShowcaseSection,
  CloseButtonShowcaseSection,
  ColorAreaShowcaseSection,
  ColorFieldShowcaseSection,
  ColorPickerShowcaseSection,
  ColorSliderShowcaseSection,
  ColorSwatchPickerShowcaseSection,
  ColorSwatchShowcaseSection,
  ComboBoxShowcaseSection,
  ComponentCatalogSection,
  ComponentDetailSection,
  DataGridShowcaseSection,
  DateFieldShowcaseSection,
  DatePickerShowcaseSection,
  DateRangePickerShowcaseSection,
  DescriptionShowcaseSection,
  DisclosureGroupShowcaseSection,
  DisclosureShowcaseSection,
  DrawerShowcaseSection,
  DropdownShowcaseSection,
  DonutChartShowcaseSection,
  EarningsShowcaseSection,
  EmptyStateShowcaseSection,
  ErrorMessageShowcaseSection,
  FieldErrorShowcaseSection,
  FieldsetShowcaseSection,
  FloatingAiChat,
  FormShowcaseSection,
  FunnelChartShowcaseSection,
  InputGroupShowcaseSection,
  InputOTPShowcaseSection,
  InputShowcaseSection,
  InteractivePlayground,
  ItemCardShowcaseSection,
  KanbanShowcaseSection,
  KbdShowcaseSection,
  KpiShowcaseSection,
  LabelShowcaseSection,
  LineChartShowcaseSection,
  LinkShowcaseSection,
  ListBoxShowcaseSection,
  MeterShowcaseSection,
  ModalShowcaseSection,
  NavbarHeader,
  NumberFieldShowcaseSection,
  NotFoundShowcaseSection,
  PaginationShowcaseSection,
  PopoverShowcaseSection,
  PromptInputShowcaseSection,
  ProgressBarShowcaseSection,
  ProgressCircleShowcaseSection,
  RadioGroupShowcaseSection,
  RangeCalendarShowcaseSection,
  SchedulePlannerShowcaseSection,
  ScrollShadowShowcaseSection,
  SearchFieldShowcaseSection,
  SelectShowcaseSection,
  SeparatorShowcaseSection,
  SheetShowcaseSection,
  Sidebar,
  SkeletonShowcaseSection,
  SliderShowcaseSection,
  SpinnerShowcaseSection,
  SurfaceShowcaseSection,
  SwitchShowcaseSection,
  TableShowcaseSection,
  TabsShowcaseSection,
  TagGroupShowcaseSection,
  TeamTableCard,
  TextAreaShowcaseSection,
  TextFieldShowcaseSection,
  TimeFieldShowcaseSection,
  TimelineShowcaseSection,
  ToastShowcaseSection,
  ToggleButtonGroupShowcaseSection,
  ToggleButtonShowcaseSection,
  ToolbarShowcaseSection,
  TooltipShowcaseSection,
  TypographyShowcaseSection,
  type ActiveSection,
} from "./components/organisms";
import type { AtomicLevel, ComponentCategory } from "./data/componentsCatalog";
import { parseAppRoute, pathForBankIdeMode, pathForSection } from "./navigation";

export function App({ profile, onSignOut }: { profile: AppProfile; onSignOut: () => void }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSection, setActiveSection] = useState<ActiveSection>(() => {
    return typeof window === "undefined" ? "dashboard" : parseAppRoute(window.location.pathname).section;
  });
  const [isCreateIdeaRoute, setIsCreateIdeaRoute] = useState(() => {
    return typeof window !== "undefined" && parseAppRoute(window.location.pathname).bankIdeMode === "create";
  });
  const [isEditIdeaRoute, setIsEditIdeaRoute] = useState(() => {
    return typeof window !== "undefined" && parseAppRoute(window.location.pathname).bankIdeMode === "edit";
  });
  const [isViewIdeaRoute, setIsViewIdeaRoute] = useState(() => {
    return typeof window !== "undefined" && parseAppRoute(window.location.pathname).bankIdeMode === "view";
  });
  const [selectedComponentName, setSelectedComponentName] = useState<string | null>(() =>
    typeof window === "undefined" ? null : parseAppRoute(window.location.pathname).componentName,
  );
  const [selectedLevel, setSelectedLevel] = useState<"all" | AtomicLevel>("all");
  const [selectedCategory, setSelectedCategory] = useState<"all" | ComponentCategory>("all");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  useEffect(() => {
    const initialRoute = parseAppRoute(window.location.pathname);
    if (window.location.pathname !== initialRoute.path) {
      window.history.replaceState(null, "", initialRoute.path);
    }
    const handlePopState = () => {
      const route = parseAppRoute(window.location.pathname);
      setActiveSection(route.section);
      setIsCreateIdeaRoute(route.bankIdeMode === "create");
      setIsEditIdeaRoute(route.bankIdeMode === "edit");
      setIsViewIdeaRoute(route.bankIdeMode === "view");
      setSelectedComponentName(route.componentName);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleSelectSection = (section: ActiveSection) => {
    setActiveSection(section);
    setIsCreateIdeaRoute(false);
    setIsEditIdeaRoute(false);
    setIsViewIdeaRoute(false);
    const targetPath = pathForSection(section, selectedComponentName);
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, "", targetPath);
    }
  };

  const handleSelectComponent = (componentName: string) => {
    setSelectedComponentName(componentName);
    setActiveSection("component-detail");
    const targetPath = pathForSection("component-detail", componentName);
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, "", targetPath);
    }
  };

  const handleBankIdeModeChange = (mode: "list" | "create" | "edit" | "view", id?: string) => {
    const nextIsCreate = mode === "create";
    const nextIsEdit = mode === "edit";
    const nextIsView = mode === "view";
    setIsCreateIdeaRoute(nextIsCreate);
    setIsEditIdeaRoute(nextIsEdit);
    setIsViewIdeaRoute(nextIsView);
    const targetPath = pathForBankIdeMode(mode, id);
    if (window.location.pathname !== targetPath && !((nextIsEdit || nextIsView) && !id)) {
      window.history.pushState(null, "", targetPath);
    }
  };

  const [isDark, setIsDark] = useState(() => {
    if (typeof window === "undefined") return false;
    const saved = window.localStorage.getItem("heroui-theme");
    if (saved) return saved === "dark";
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  });

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.setAttribute("data-theme", isDark ? "dark" : "light");
    root.style.colorScheme = isDark ? "dark" : "light";
    window.localStorage.setItem("heroui-theme", isDark ? "dark" : "light");
  }, [isDark]);

  // Jika user mengetik di search bar, otomatis tampilkan katalog komponen
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim() && activeSection !== "catalog") {
      handleSelectSection("catalog");
    }
  };

  const breadcrumbs = getAppBreadcrumbs({
    activeSection,
    isViewIdeaRoute,
    isEditIdeaRoute,
    isCreateIdeaRoute,
    selectedCategory,
    selectedLevel,
    handleSelectSection,
    handleBankIdeModeChange,
    setSelectedCategory,
    setSelectedLevel,
  });

  if (activeSection === "route-error") {
    return (
      <main className="min-h-dvh bg-surface-secondary">
        <NotFound
          documentTitle="404 · Halaman tidak ditemukan"
          showBack={false}
          onAction={() => handleSelectSection("dashboard")}
        />
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toast.Provider placement="bottom end" />

      <div className="flex min-h-screen">
        {/* Desktop Sidebar (Expandable / Collapsible Rail) */}
        <div
          className={[
            "hidden shrink-0 border-r border-border transition-all duration-200 lg:sticky lg:top-0 lg:block lg:h-screen",
            isSidebarCollapsed ? "w-16" : "w-72",
          ].join(" ")}
        >
          <Sidebar
            activeSection={activeSection}
            onSelectSection={handleSelectSection}
            selectedComponentName={selectedComponentName}
            onSelectComponent={handleSelectComponent}
            selectedLevel={selectedLevel}
            onSelectLevel={setSelectedLevel}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            isCollapsed={isSidebarCollapsed}
          />
        </div>

        {/* Mobile Drawer Sidebar */}
        <Drawer isOpen={isMobileSidebarOpen} onOpenChange={setIsMobileSidebarOpen}>
          <Drawer.Backdrop>
            <Drawer.Content placement="left" className="w-72 p-0">
              <Drawer.Dialog aria-label="Navigasi Sidebar" className="h-full p-0">
                <Sidebar
                  activeSection={activeSection}
                  onSelectSection={handleSelectSection}
                  selectedComponentName={selectedComponentName}
                  onSelectComponent={handleSelectComponent}
                  selectedLevel={selectedLevel}
                  onSelectLevel={setSelectedLevel}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  onItemNavigate={() => setIsMobileSidebarOpen(false)}
                />
              </Drawer.Dialog>
            </Drawer.Content>
          </Drawer.Backdrop>
        </Drawer>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          <NavbarHeader
            userName={profile.name}
            userRole={profile.role}
            onSignOut={onSignOut}
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            isDark={isDark}
            onToggleDark={setIsDark}
            isSidebarCollapsed={isSidebarCollapsed}
            onToggleSidebarCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
            onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
            breadcrumbs={breadcrumbs}
          />

          <main className="w-full flex-1 space-y-10 bg-background px-4 py-8 sm:px-6">
            {activeSection === "dashboard" ? (
              <WorkspaceDashboard onOpenBankIde={() => handleSelectSection("bank-ide")} />
            ) : null}
            {activeSection === "bank-ide" ? (
              <BankIdePage
                profile={profile}
                mode={isViewIdeaRoute ? "view" : isEditIdeaRoute ? "edit" : isCreateIdeaRoute ? "create" : "list"}
                onModeChange={handleBankIdeModeChange}
              />
            ) : null}
            {activeSection === "instagram-settings" ? <InstagramSettingsPage profile={profile} /> : null}
            {activeSection === "overview" ? <TeamTableCard /> : null}
            {activeSection === "playground" ? <InteractivePlayground /> : null}
            {activeSection === "alert" ? <AlertShowcaseSection /> : null}
            {activeSection === "avatar" ? <AvatarShowcaseSection /> : null}
            {activeSection === "avatar-group" ? <AvatarGroupShowcaseSection /> : null}
            {activeSection === "badge" ? <BadgeShowcaseSection /> : null}
            {activeSection === "button" ? <ButtonShowcaseSection /> : null}
            {activeSection === "button-group" ? <ButtonGroupShowcaseSection /> : null}
            {activeSection === "checkbox" ? <CheckboxShowcaseSection /> : null}
            {activeSection === "checkbox-group" ? <CheckboxGroupShowcaseSection /> : null}
            {activeSection === "chip" ? <ChipShowcaseSection /> : null}
            {activeSection === "close-button" ? <CloseButtonShowcaseSection /> : null}
            {activeSection === "component-detail" && selectedComponentName ? (
              <ComponentDetailSection
                componentName={selectedComponentName}
                onBackToCatalog={() => handleSelectSection("catalog")}
              />
            ) : null}
            {activeSection === "toggle-button" ? <ToggleButtonShowcaseSection /> : null}
            {activeSection === "toggle-button-group" ? (
              <ToggleButtonGroupShowcaseSection />
            ) : null}
            {activeSection === "slider" ? <SliderShowcaseSection /> : null}
            {activeSection === "meter" ? <MeterShowcaseSection /> : null}
            {activeSection === "progress-bar" ? <ProgressBarShowcaseSection /> : null}
            {activeSection === "progress-circle" ? <ProgressCircleShowcaseSection /> : null}
            {activeSection === "schedule-planner" ? <SchedulePlannerShowcaseSection /> : null}
            {activeSection === "scroll-shadow" ? <ScrollShadowShowcaseSection /> : null}
            {activeSection === "skeleton" ? <SkeletonShowcaseSection /> : null}
            {activeSection === "spinner" ? <SpinnerShowcaseSection /> : null}
            {activeSection === "card" ? <CardShowcaseSection /> : null}
            {activeSection === "kbd" ? <KbdShowcaseSection /> : null}
            {activeSection === "separator" ? <SeparatorShowcaseSection /> : null}
            {activeSection === "surface" ? <SurfaceShowcaseSection /> : null}
            {activeSection === "toolbar" ? <ToolbarShowcaseSection /> : null}
            {activeSection === "typography" ? <TypographyShowcaseSection /> : null}
            {activeSection === "accordion" ? <AccordionShowcaseSection /> : null}
            {activeSection === "breadcrumbs" ? <BreadcrumbsShowcaseSection /> : null}
            {activeSection === "disclosure" ? <DisclosureShowcaseSection /> : null}
            {activeSection === "disclosure-group" ? (
              <DisclosureGroupShowcaseSection />
            ) : null}
            {activeSection === "link" ? <LinkShowcaseSection /> : null}
            {activeSection === "pagination" ? <PaginationShowcaseSection /> : null}
            {activeSection === "alert-dialog" ? <AlertDialogShowcaseSection /> : null}
            {activeSection === "drawer" ? <DrawerShowcaseSection /> : null}
            {activeSection === "dropdown" ? <DropdownShowcaseSection /> : null}
            {activeSection === "list-box" ? <ListBoxShowcaseSection /> : null}
            {activeSection === "modal" ? <ModalShowcaseSection /> : null}
            {activeSection === "not-found" ? <NotFoundShowcaseSection /> : null}
            {activeSection === "popover" ? <PopoverShowcaseSection /> : null}
            {activeSection === "prompt-input" ? <PromptInputShowcaseSection /> : null}
            {activeSection === "ai-agent-activity" ? (
              <AIAgentActivityShowcaseSection />
            ) : null}
            {activeSection === "ai-response" ? <AIResponseShowcaseSection /> : null}
            {activeSection === "chat" ? <ChatShowcaseSection /> : null}
            {activeSection === "sheet" ? <SheetShowcaseSection /> : null}
            {activeSection === "tag-group" ? <TagGroupShowcaseSection /> : null}
            {activeSection === "toast" ? <ToastShowcaseSection /> : null}
            {activeSection === "tooltip" ? <TooltipShowcaseSection /> : null}
            {activeSection === "description" ? <DescriptionShowcaseSection /> : null}
            {activeSection === "error-message" ? <ErrorMessageShowcaseSection /> : null}
            {activeSection === "field-error" ? <FieldErrorShowcaseSection /> : null}
            {activeSection === "fieldset" ? <FieldsetShowcaseSection /> : null}
            {activeSection === "form" ? <FormShowcaseSection /> : null}
            {activeSection === "input" ? <InputShowcaseSection /> : null}
            {activeSection === "input-group" ? <InputGroupShowcaseSection /> : null}
            {activeSection === "input-otp" ? <InputOTPShowcaseSection /> : null}
            {activeSection === "label" ? <LabelShowcaseSection /> : null}
            {activeSection === "number-field" ? <NumberFieldShowcaseSection /> : null}
            {activeSection === "radio-group" ? <RadioGroupShowcaseSection /> : null}
            {activeSection === "search-field" ? <SearchFieldShowcaseSection /> : null}
            {activeSection === "text-area" ? <TextAreaShowcaseSection /> : null}
            {activeSection === "text-field" ? <TextFieldShowcaseSection /> : null}
            {activeSection === "autocomplete" ? <AutocompleteShowcaseSection /> : null}
            {activeSection === "combo-box" ? <ComboBoxShowcaseSection /> : null}
            {activeSection === "select" ? <SelectShowcaseSection /> : null}
            {activeSection === "calendar" ? <CalendarShowcaseSection /> : null}
            {activeSection === "date-field" ? <DateFieldShowcaseSection /> : null}
            {activeSection === "date-picker" ? <DatePickerShowcaseSection /> : null}
            {activeSection === "date-range-picker" ? (
              <DateRangePickerShowcaseSection />
            ) : null}
            {activeSection === "range-calendar" ? <RangeCalendarShowcaseSection /> : null}
            {activeSection === "time-field" ? <TimeFieldShowcaseSection /> : null}
            {activeSection === "color-area" ? <ColorAreaShowcaseSection /> : null}
            {activeSection === "color-field" ? <ColorFieldShowcaseSection /> : null}
            {activeSection === "color-picker" ? <ColorPickerShowcaseSection /> : null}
            {activeSection === "color-slider" ? <ColorSliderShowcaseSection /> : null}
            {activeSection === "color-swatch" ? <ColorSwatchShowcaseSection /> : null}
            {activeSection === "color-swatch-picker" ? (
              <ColorSwatchPickerShowcaseSection />
            ) : null}
            {activeSection === "switch" ? <SwitchShowcaseSection /> : null}
            {activeSection === "data-grid" ? <DataGridShowcaseSection /> : null}
            {activeSection === "empty-state" ? <EmptyStateShowcaseSection /> : null}
            {activeSection === "item-card" ? <ItemCardShowcaseSection /> : null}
            {activeSection === "kanban" ? <KanbanShowcaseSection /> : null}
            {activeSection === "table" ? <TableShowcaseSection /> : null}
            {activeSection === "tabs" ? <TabsShowcaseSection /> : null}
            {activeSection === "timeline" ? <TimelineShowcaseSection /> : null}
            {activeSection === "kpi" ? <KpiShowcaseSection /> : null}
            {activeSection === "chart-area" ? <ChartsShowcaseSection view="area" /> : null}
            {activeSection === "chart-activity-heatmap" ? <ActivityHeatmapShowcaseSection /> : null}
            {activeSection === "chart-bar" ? <BarChartShowcaseSection /> : null}
            {activeSection === "chart-line" ? <LineChartShowcaseSection /> : null}
            {activeSection === "chart-composed" ? (
              <ChartsShowcaseSection view="composed" />
            ) : null}
            {activeSection === "chart-donut" ? <DonutChartShowcaseSection /> : null}
            {activeSection === "chart-earnings" ? <EarningsShowcaseSection /> : null}
            {activeSection === "chart-funnel" ? <FunnelChartShowcaseSection /> : null}
            {activeSection === "chart-pie" ? <ChartsShowcaseSection view="pie" /> : null}
            {activeSection === "chart-radar" ? <ChartsShowcaseSection view="radar" /> : null}
            {activeSection === "chart-radial" ? (
              <ChartsShowcaseSection view="radial" />
            ) : null}
            {activeSection === "chart-tooltip" ? (
              <ChartsShowcaseSection view="tooltip" />
            ) : null}
            {activeSection === "catalog" ? (
              <ComponentCatalogSection
                searchQuery={searchQuery}
                selectedLevel={selectedLevel}
                onSelectLevel={setSelectedLevel}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                onOpenComponent={handleSelectSection}
              />
            ) : null}
          </main>
        </div>
      </div>

      <FloatingAiChat />
    </div>
  );
}

export default App;
