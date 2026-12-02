import type { ActiveSection } from "./components/organisms";
import type { AtomicLevel, ComponentCategory } from "./data/componentsCatalog";

interface BreadcrumbOptions {
  activeSection: ActiveSection;
  isViewIdeaRoute: boolean;
  isEditIdeaRoute: boolean;
  isCreateIdeaRoute: boolean;
  selectedCategory: "all" | ComponentCategory;
  selectedLevel: "all" | AtomicLevel;
  handleSelectSection: (section: ActiveSection) => void;
  handleBankIdeModeChange: (mode: "list" | "create" | "edit" | "view", id?: string) => void;
  setSelectedCategory: (category: "all" | ComponentCategory) => void;
  setSelectedLevel: (level: "all" | AtomicLevel) => void;
}

export function getAppBreadcrumbs({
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
}: BreadcrumbOptions) {
  if (activeSection === "not-found") {
    return [
      { label: "Home", onPress: () => handleSelectSection("dashboard") },
      { label: "Design System", onPress: () => handleSelectSection("catalog") },
      { label: "NotFound" },
    ];
  }

  return [
    {
      label: "Home",
      onPress: () => handleSelectSection("dashboard"),
    },
    ...(activeSection === "dashboard" || activeSection === "bank-ide" || activeSection === "instagram-settings"
      ? []
      : [{
          label: "Design System",
          onPress: () => {
            handleSelectSection("catalog");
            setSelectedCategory("all");
            setSelectedLevel("all");
          },
        }]),
    ...(activeSection === "dashboard" ? [{ label: "Dashboard" }] : []),
    ...(activeSection === "instagram-settings" ? [{ label: "Pengaturan" }, { label: "Koneksi Instagram" }] : []),
    ...(activeSection === "instagram-settings"
      ? []
      : activeSection === "bank-ide"
      ? isViewIdeaRoute
        ? [
            {
              label: "Bank Ide Konten",
              onPress: () => handleBankIdeModeChange("list"),
            },
            { label: "Detail Konten" },
          ]
        : isEditIdeaRoute
        ? [
            {
              label: "Bank Ide Konten",
              onPress: () => handleBankIdeModeChange("list"),
            },
            { label: "Edit Konten" },
          ]
        : isCreateIdeaRoute
        ? [
            {
              label: "Bank Ide Konten",
              onPress: () => handleBankIdeModeChange("list"),
            },
            { label: "Form Create" },
          ]
        : [{ label: "Bank Ide Konten" }]
      : activeSection === "overview"
      ? [{ label: "Atomic Overview" }]
      : activeSection === "playground"
        ? [{ label: "Interactive Playground" }]
        : activeSection === "alert"
          ? [{ label: "Alert" }]
          : activeSection === "avatar"
          ? [{ label: "Avatar" }]
          : activeSection === "avatar-group"
            ? [{ label: "AvatarGroup" }]
            : activeSection === "badge"
              ? [{ label: "Badge" }]
              : activeSection === "button"
                ? [{ label: "Button" }]
                : activeSection === "button-group"
                  ? [{ label: "ButtonGroup" }]
                  : activeSection === "checkbox"
                  ? [{ label: "Checkbox" }]
                  : activeSection === "checkbox-group"
                    ? [{ label: "CheckboxGroup" }]
                    : activeSection === "close-button"
                  ? [{ label: "CloseButton" }]
                    : activeSection === "toggle-button"
                      ? [{ label: "ToggleButton" }]
                      : activeSection === "toggle-button-group"
                        ? [{ label: "ToggleButtonGroup" }]
                        : activeSection === "slider"
                          ? [{ label: "Slider" }]
                          : activeSection === "meter"
                            ? [{ label: "Meter" }]
                            : activeSection === "progress-bar"
                              ? [{ label: "ProgressBar" }]
                              : activeSection === "progress-circle"
                                ? [{ label: "ProgressCircle" }]
                                : activeSection === "schedule-planner"
                                  ? [{ label: "SchedulePlanner" }]
                                  : activeSection === "scroll-shadow"
                                    ? [{ label: "ScrollShadow" }]
                                  : activeSection === "skeleton"
                                    ? [{ label: "Skeleton" }]
                                    : activeSection === "spinner"
                                      ? [{ label: "Spinner" }]
                                      : activeSection === "card"
                                        ? [{ label: "Card" }]
                                        : activeSection === "kbd"
                                          ? [{ label: "Kbd" }]
                                          : activeSection === "separator"
                                            ? [{ label: "Separator" }]
                                            : activeSection === "surface"
                                              ? [{ label: "Surface" }]
                                              : activeSection === "toolbar"
                                                ? [{ label: "Toolbar" }]
                                                : activeSection === "typography"
                                                  ? [{ label: "Typography" }]
                                                  : activeSection === "accordion"
                                                    ? [{ label: "Accordion" }]
                                                    : activeSection === "breadcrumbs"
                                                      ? [{ label: "Breadcrumbs" }]
                                                      : activeSection === "disclosure"
                                                        ? [{ label: "Disclosure" }]
                                                        : activeSection === "disclosure-group"
                                                          ? [{ label: "DisclosureGroup" }]
                                                          : activeSection === "link"
                                                            ? [{ label: "Link" }]
                                                            : activeSection === "pagination"
                                                              ? [{ label: "Pagination" }]
                                                              : activeSection === "alert-dialog"
                                                                ? [{ label: "AlertDialog" }]
                                                                : activeSection === "drawer"
                                                                  ? [{ label: "Drawer" }]
                                                                  : activeSection === "dropdown"
                                                                    ? [{ label: "Dropdown" }]
                                                                    : activeSection === "list-box"
                                                                      ? [{ label: "ListBox" }]
                                                                      : activeSection === "modal"
                                                                        ? [{ label: "Modal" }]
                                                                        : activeSection === "popover"
                                                                          ? [{ label: "Popover" }]
                                                                          : activeSection === "prompt-input"
                                                                            ? [{ label: "PromptInput" }]
                                                                            : activeSection === "ai-agent-activity"
                                                                              ? [{ label: "AIAgentActivity" }]
                                                                              : activeSection === "ai-response"
                                                                                ? [{ label: "AIResponse" }]
                                                                              : activeSection === "chat"
                                                                                ? [{ label: "Chat" }]
                                                                          : activeSection === "sheet"
                                                                            ? [{ label: "Sheet" }]
                                                                            : activeSection === "tag-group"
                                                                              ? [{ label: "TagGroup" }]
                                                                              : activeSection === "toast"
                                                                                ? [{ label: "Toast" }]
                                                                                : activeSection === "tooltip"
                                                                                  ? [{ label: "Tooltip" }]
                                                                                  : activeSection === "description"
                                                                                    ? [{ label: "Description" }]
                                                                                    : activeSection === "error-message"
                                                                                      ? [{ label: "ErrorMessage" }]
                                                                                      : activeSection === "field-error"
                                                                                        ? [{ label: "FieldError" }]
                                                                                        : activeSection === "fieldset"
                                                                                          ? [{ label: "Fieldset" }]
                                                                                          : activeSection === "form"
                                                                                            ? [{ label: "Form" }]
                                                                                            : activeSection === "input"
                                                                                              ? [{ label: "Input" }]
                                                                                              : activeSection === "input-group"
                                                                                                ? [{ label: "InputGroup" }]
                                                                                                : activeSection === "input-otp"
                                                                                                  ? [{ label: "InputOTP" }]
                                                                                                  : activeSection === "label"
                                                                                                    ? [{ label: "Label" }]
                                                                                                    : activeSection === "number-field"
                                                                                                      ? [{ label: "NumberField" }]
                                                                                                      : activeSection === "radio-group"
                                                                                                        ? [{ label: "RadioGroup" }]
                                                                                                        : activeSection === "search-field"
                                                                                                          ? [{ label: "SearchField" }]
                                                                                                          : activeSection === "text-area"
                                                                                                            ? [{ label: "TextArea" }]
                                                                                                            : activeSection === "text-field"
                                                                                                              ? [{ label: "TextField" }]
                                                                                                              : activeSection === "autocomplete"
                                                                                                                ? [{ label: "Autocomplete" }]
                                                                                                                : activeSection === "combo-box"
                                                                                                                  ? [{ label: "ComboBox" }]
                                                                                                                  : activeSection === "select"
                                                                                                                    ? [{ label: "Select" }]
                                                                                                                    : activeSection === "calendar"
                                                                                                                      ? [{ label: "Calendar" }]
                                                                                                                      : activeSection === "date-field"
                                                                                                                        ? [{ label: "DateField" }]
                                                                                                                        : activeSection === "date-picker"
                                                                                                                          ? [{ label: "DatePicker" }]
                                                                                                                          : activeSection === "date-range-picker"
                                                                                                                            ? [{ label: "DateRangePicker" }]
                                                                                                                            : activeSection === "range-calendar"
                                                                                                                              ? [{ label: "RangeCalendar" }]
                                                                                                                                                             : activeSection === "time-field"
                                                                                                                                ? [{ label: "TimeField" }]
                                                                                                                                : activeSection === "color-area"
                                                                                                                                  ? [{ label: "ColorArea" }]
                                                                                                                                  : activeSection === "color-field"
                                                                                                                                    ? [{ label: "ColorField" }]
                                                                                                                                    : activeSection === "color-picker"
                                                                                                                                      ? [{ label: "ColorPicker" }]
                                                                                                                                      : activeSection === "color-slider"
                                                                                                                                        ? [{ label: "ColorSlider" }]
                                                                                                                                        : activeSection === "color-swatch"
                                                                                                                                          ? [{ label: "ColorSwatch" }]
                                                                                                                                          : activeSection === "color-swatch-picker"
                                                                                                                                            ? [{ label: "ColorSwatchPicker" }]
                                                                                                                                            : activeSection === "switch"
                            ? [{ label: "Switch" }]
                            : activeSection === "data-grid"
                        ? [{ label: "DataGrid" }]
                        : activeSection === "empty-state"
                          ? [{ label: "EmptyState" }]
                          : activeSection === "item-card"
                            ? [{ label: "ItemCard" }]
                            : activeSection === "kanban"
                              ? [{ label: "Kanban" }]
                              : activeSection === "table"
                                ? [{ label: "Table" }]
                                : activeSection === "tabs"
                                  ? [{ label: "Tabs" }]
                                  : activeSection === "timeline"
                                  ? [{ label: "Timeline" }]
          : activeSection === "kpi" || activeSection.startsWith("chart-")
          ? [
              {
                label: "Charts & KPI",
                onPress: () => handleSelectSection("kpi"),
              },
              {
                label:
                  activeSection === "kpi"
                    ? "KPI"
                    : activeSection === "chart-area"
                      ? "AreaChart"
                      : activeSection === "chart-activity-heatmap"
                        ? "ActivityHeatmap"
                      : activeSection === "chart-bar"
                        ? "BarChart"
                        : activeSection === "chart-line"
                          ? "LineChart"
                          : activeSection === "chart-composed"
                            ? "ComposedChart"
                            : activeSection === "chart-donut"
                              ? "DonutChart"
                              : activeSection === "chart-earnings"
                                ? "Earnings"
                                : activeSection === "chart-funnel"
                                  ? "FunnelChart"
                                  : activeSection === "chart-pie"
                                    ? "PieChart"
                              : activeSection === "chart-radar"
                                ? "RadarChart"
                                : activeSection === "chart-radial"
                                  ? "RadialChart"
                                  : "ChartTooltip",
              },
            ]
          : [
              {
                label: "Components",
                onPress: () => {
                  handleSelectSection("catalog");
                  setSelectedCategory("all");
                  setSelectedLevel("all");
                },
              },
              ...(selectedCategory !== "all"
                ? [{ label: selectedCategory }]
                : selectedLevel !== "all"
                  ? [
                      {
                        label:
                          selectedLevel === "atom"
                            ? "Atoms"
                            : selectedLevel === "molecule"
                              ? "Molecules"
                              : "Organisms",
                      },
                    ]
                  : []),
            ]),
  ];

}
