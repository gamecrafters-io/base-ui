import { BrowserRouter, Route, Routes } from "react-router";
import { Layout } from "../components";
import {
    Accordion,
    ActionBar,
    ActionList,
    ActionMenu,
    Alert,
    AnchoredOverlay,
    AspectRatio,
    Attachment,
    Autocomplete,
    Avatar,
    AvatarStack,
    Badge,
    Banner,
    Blankslate,
    Blockquote,
    Box,
    Breadcrumbs,
    Bubble,
    Button,
    ButtonGroup,
    Calendar,
    Card,
    Carousel,
    Changelog,
    Chart,
    Checkbox,
    CheckboxCard,
    CheckboxGroup,
    Clipboard,
    Code,
    CodeBlock,
    CodeEditor,
    Collapsible,
    Combobox,
    CommandPalette,
    ConfirmationDialog,
    ContextMenu,
    CounterLabel,
    DataTable,
    DatePicker,
    Details,
    Dialog,
    Drawer,
    Em,
    EmptyState,
    FileUpload,
    FilteredActionList,
    FloatingPanel,
    Flow,
    FormatByte,
    FormatNumber,
    FormControl,
    Frame,
    Globe,
    Header,
    Heading,
    Highlight,
    Home,
    HoverCard,
    IconButton,
    Image,
    ImageCropper,
    InlineEdit,
    InlineMessage,
    Installation,
    JSONTreeView,
    KeybindingHint,
    Label,
    LabelGroup,
    LayerCard,
    LayerDialog,
    Link,
    List,
    Map,
    Mark,
    Markdown,
    Marquee,
    MCPServer,
    Message,
    Meter,
    NativeSelect,
    NotFound,
    NumberInput,
    PageHeader,
    PageLayout,
    Pagination,
    PasswordInput,
    PINInput,
    Placeholder,
    Popover,
    Portal,
    Presence,
    PrimitivesColor,
    PrimitivesSize,
    PrimitivesTypography,
    ProgressBar,
    ProgressCircle,
    QRCode,
    Radio,
    RadioCard,
    RadioGroup,
    Rating,
    RelativeTime,
    Resizable,
    RichTextEditor,
    ScrollableRegion,
    SegmentedControl,
    Select,
    SelectPanel,
    Separator,
    Showcase,
    SkeletonAvatar,
    SkeletonBox,
    SkeletonText,
    Slider,
    Spinner,
    Stack,
    StateLabel,
    StatisticCard,
    Status,
    Steps,
    Storybook,
    Strong,
    Swap,
    Switch,
    TableOfContents,
    Tabs,
    TagInput,
    Text,
    Textarea,
    TextInput,
    Timeline,
    Timer,
    Toast,
    Token,
    Tooltip,
    TopicTag,
    Tour,
    TreeView,
} from "../features";

// What the site is driven by from the address bar: the path is read from the browser's own history,
// so a link is followed by redrawing the page rather than by asking the server for another one.
//
// It is a piece of its own rather than part of the mount, so what the app is drawn under is settled
// in one place and where it can be gone in another, and neither has to be read to change the other
const Router = () => (
    <BrowserRouter>
        {/* Which page stands at which path. Every one of them is drawn inside the layout rather
            than beside it, so the row across the top is drawn once and stays where it is as the
            reader moves between pages, and so does the column of links on the pages that carry it.

            A component is named here as every other page is, since each one stands on its own and
            says what is true of it rather than being handed a name to answer under. The column
            beside the page names every component the library exports and is written up ahead of
            them, so a path it names that has yet to be written lands on the page for a path with
            nothing behind it, inside the layout, with the column still there to be gone on from */}
        <Routes>
            {/* The page the site opens on is arrived at rather than looked up, and says what the
                library is before there is anything in it to look up, so it is drawn without the
                column of links. Which pages carry the column is said here, where which page
                stands at which path is settled already, rather than inside the layout, which
                would then have to know the paths as well as draw what stands at them */}
            <Route element={<Layout sidebar={false} />}>
                <Route index element={<Home />} />
                {/* What has been built with the library is looked over rather than looked up, so
                    it stands beside the page the site opens on rather than in the library: it is
                    reached from the row across the top and is drawn without the column of links,
                    which names components rather than the things they were used to build */}
                <Route path="showcase" element={<Showcase />} />
            </Route>
            <Route element={<Layout />}>
                <Route path="overview/installation" element={<Installation />} />
                <Route path="overview/changelog" element={<Changelog />} />
                <Route path="guides/mcp-server" element={<MCPServer />} />
                <Route path="primitives/color" element={<PrimitivesColor />} />
                <Route path="primitives/size" element={<PrimitivesSize />} />
                <Route path="primitives/typography" element={<PrimitivesTypography />} />
                <Route path="components/accordion" element={<Accordion />} />
                <Route path="components/action-bar" element={<ActionBar />} />
                <Route path="components/action-list" element={<ActionList />} />
                <Route path="components/action-menu" element={<ActionMenu />} />
                <Route path="components/alert" element={<Alert />} />
                <Route path="components/anchored-overlay" element={<AnchoredOverlay />} />
                <Route path="components/aspect-ratio" element={<AspectRatio />} />
                <Route path="components/attachment" element={<Attachment />} />
                <Route path="components/autocomplete" element={<Autocomplete />} />
                <Route path="components/avatar" element={<Avatar />} />
                <Route path="components/avatar-stack" element={<AvatarStack />} />
                <Route path="components/badge" element={<Badge />} />
                <Route path="components/banner" element={<Banner />} />
                <Route path="components/blankslate" element={<Blankslate />} />
                <Route path="components/blockquote" element={<Blockquote />} />
                <Route path="components/box" element={<Box />} />
                <Route path="components/breadcrumbs" element={<Breadcrumbs />} />
                <Route path="components/bubble" element={<Bubble />} />
                <Route path="components/button" element={<Button />} />
                <Route path="components/button-group" element={<ButtonGroup />} />
                <Route path="components/calendar" element={<Calendar />} />
                <Route path="components/card" element={<Card />} />
                <Route path="components/carousel" element={<Carousel />} />
                <Route path="components/chart" element={<Chart />} />
                <Route path="components/checkbox" element={<Checkbox />} />
                <Route path="components/checkbox-card" element={<CheckboxCard />} />
                <Route path="components/checkbox-group" element={<CheckboxGroup />} />
                <Route path="components/clipboard" element={<Clipboard />} />
                <Route path="components/code" element={<Code />} />
                <Route path="components/code-block" element={<CodeBlock />} />
                <Route path="components/code-editor" element={<CodeEditor />} />
                <Route path="components/collapsible" element={<Collapsible />} />
                <Route path="components/combobox" element={<Combobox />} />
                <Route path="components/command-palette" element={<CommandPalette />} />
                <Route path="components/confirmation-dialog" element={<ConfirmationDialog />} />
                <Route path="components/context-menu" element={<ContextMenu />} />
                <Route path="components/counter-label" element={<CounterLabel />} />
                <Route path="components/data-table" element={<DataTable />} />
                <Route path="components/date-picker" element={<DatePicker />} />
                <Route path="components/details" element={<Details />} />
                <Route path="components/dialog" element={<Dialog />} />
                <Route path="components/drawer" element={<Drawer />} />
                <Route path="components/em" element={<Em />} />
                <Route path="components/empty-state" element={<EmptyState />} />
                <Route path="components/file-upload" element={<FileUpload />} />
                <Route path="components/filtered-action-list" element={<FilteredActionList />} />
                <Route path="components/floating-panel" element={<FloatingPanel />} />
                <Route path="components/flow" element={<Flow />} />
                <Route path="components/format-byte" element={<FormatByte />} />
                <Route path="components/format-number" element={<FormatNumber />} />
                <Route path="components/form-control" element={<FormControl />} />
                <Route path="components/frame" element={<Frame />} />
                <Route path="components/globe" element={<Globe />} />
                <Route path="components/header" element={<Header />} />
                <Route path="components/heading" element={<Heading />} />
                <Route path="components/highlight" element={<Highlight />} />
                <Route path="components/hover-card" element={<HoverCard />} />
                <Route path="components/icon-button" element={<IconButton />} />
                <Route path="components/image" element={<Image />} />
                <Route path="components/image-cropper" element={<ImageCropper />} />
                <Route path="components/inline-edit" element={<InlineEdit />} />
                <Route path="components/inline-message" element={<InlineMessage />} />
                <Route path="components/json-tree-view" element={<JSONTreeView />} />
                <Route path="components/keybinding-hint" element={<KeybindingHint />} />
                <Route path="components/label" element={<Label />} />
                <Route path="components/label-group" element={<LabelGroup />} />
                <Route path="components/layer-card" element={<LayerCard />} />
                <Route path="components/layer-dialog" element={<LayerDialog />} />
                <Route path="components/link" element={<Link />} />
                <Route path="components/list" element={<List />} />
                <Route path="components/map" element={<Map />} />
                <Route path="components/mark" element={<Mark />} />
                <Route path="components/markdown" element={<Markdown />} />
                <Route path="components/marquee" element={<Marquee />} />
                <Route path="components/message" element={<Message />} />
                <Route path="components/meter" element={<Meter />} />
                <Route path="components/native-select" element={<NativeSelect />} />
                <Route path="components/number-input" element={<NumberInput />} />
                <Route path="components/page-header" element={<PageHeader />} />
                <Route path="components/page-layout" element={<PageLayout />} />
                <Route path="components/pagination" element={<Pagination />} />
                <Route path="components/password-input" element={<PasswordInput />} />
                <Route path="components/pin-input" element={<PINInput />} />
                <Route path="components/placeholder" element={<Placeholder />} />
                <Route path="components/popover" element={<Popover />} />
                <Route path="components/portal" element={<Portal />} />
                <Route path="components/presence" element={<Presence />} />
                <Route path="components/progress-bar" element={<ProgressBar />} />
                <Route path="components/progress-circle" element={<ProgressCircle />} />
                <Route path="components/qr-code" element={<QRCode />} />
                <Route path="components/radio" element={<Radio />} />
                <Route path="components/radio-card" element={<RadioCard />} />
                <Route path="components/radio-group" element={<RadioGroup />} />
                <Route path="components/rating" element={<Rating />} />
                <Route path="components/relative-time" element={<RelativeTime />} />
                <Route path="components/resizable" element={<Resizable />} />
                <Route path="components/rich-text-editor" element={<RichTextEditor />} />
                <Route path="components/scrollable-region" element={<ScrollableRegion />} />
                <Route path="components/segmented-control" element={<SegmentedControl />} />
                <Route path="components/select" element={<Select />} />
                <Route path="components/select-panel" element={<SelectPanel />} />
                <Route path="components/separator" element={<Separator />} />
                <Route path="components/skeleton-avatar" element={<SkeletonAvatar />} />
                <Route path="components/skeleton-box" element={<SkeletonBox />} />
                <Route path="components/skeleton-text" element={<SkeletonText />} />
                <Route path="components/slider" element={<Slider />} />
                <Route path="components/spinner" element={<Spinner />} />
                <Route path="components/stack" element={<Stack />} />
                <Route path="components/state-label" element={<StateLabel />} />
                <Route path="components/statistic-card" element={<StatisticCard />} />
                <Route path="components/status" element={<Status />} />
                <Route path="components/steps" element={<Steps />} />
                <Route path="components/strong" element={<Strong />} />
                <Route path="components/swap" element={<Swap />} />
                <Route path="components/switch" element={<Switch />} />
                <Route path="components/table-of-contents" element={<TableOfContents />} />
                <Route path="components/tabs" element={<Tabs />} />
                <Route path="components/tag-input" element={<TagInput />} />
                <Route path="components/text" element={<Text />} />
                <Route path="components/textarea" element={<Textarea />} />
                <Route path="components/text-input" element={<TextInput />} />
                <Route path="components/timeline" element={<Timeline />} />
                <Route path="components/timer" element={<Timer />} />
                <Route path="components/toast" element={<Toast />} />
                <Route path="components/token" element={<Token />} />
                <Route path="components/tooltip" element={<Tooltip />} />
                <Route path="components/topic-tag" element={<TopicTag />} />
                <Route path="components/tour" element={<Tour />} />
                <Route path="components/tree-view" element={<TreeView />} />
                {/* The Storybook is read at the path itself and nowhere under it: what stands
                    under it in a build is the Storybook's own files, answered as files before
                    the site is reached, so a path written here would never be read */}
                <Route path="storybook" element={<Storybook />} />
                <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
    </BrowserRouter>
);

export default Router;
