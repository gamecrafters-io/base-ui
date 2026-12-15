import * as React from "react";
import { Link, useLocation } from "react-router";
import { ActionList, Stack } from "@gamecrafters/base-ui/react";

// Somewhere the sidebar can send the reader. The icon stands beside the label rather than in
// place of it, so a link written without one is still read the same way
type SidebarLink = {
    label: string;
    href: string;
    icon?: React.ElementType;
    // Marks the link standing for the page being read, which is the one the list shows. It is
    // worked out from the path being read unless it is said here, for the link that stands for
    // a page the path alone does not name
    current?: boolean;
    // Leads off the site, so it is opened away from the page it was followed from
    external?: boolean;
};

// A run of links under a heading of its own. The title names the part of the site they belong
// to, which is what sets one section apart from the next
type SidebarSection = {
    title: string;
    links: SidebarLink[];
};

// What a link leading off the site is opened with. One that stays on it is left to the router,
// so there is nothing to say about it here
const externalLinkProps = {
    target: "_blank",
    rel: "noreferrer",
} as const;

// Which element an item is drawn as is the router's link, whose own props the list's item does
// not know, so the item is widened here to take them along with its own
const LinkItem: React.ElementType = ActionList.LinkItem;

// One row of the list. A link that stays on the site is followed by the router rather than by the
// browser, so the page it leads to is drawn in place of the one being read and the row across the
// top and the column of links are left where they are. One that leads off the site is an ordinary
// anchor, since there is nothing for the router to draw at the other end of it.
//
// The two are written out separately rather than as one item handed different props, since what
// the item is drawn as decides which props it takes and a single item would have to be both
const renderLink = (
    { label, href, icon: Icon, current, external }: SidebarLink,
    pathname: string,
) => {
    // The link standing for the page being read is worked out from the path rather than asked
    // for, since the page already says which one it is. A caller that knows better says so and
    // is taken at its word
    const ariaCurrent = (current ?? pathname === href) ? "page" : undefined;

    const content = (
        <>
            {Icon ? (
                <ActionList.LeadingVisual>
                    <Icon />
                </ActionList.LeadingVisual>
            ) : null}
            {label}
        </>
    );

    return external ? (
        <LinkItem
            key={href}
            href={href}
            aria-current={ariaCurrent}
            // The item standing for the page being read is the one the list shows
            active={ariaCurrent !== undefined}
            {...externalLinkProps}
        >
            {content}
        </LinkItem>
    ) : (
        <LinkItem
            key={href}
            as={Link}
            to={href}
            aria-current={ariaCurrent}
            active={ariaCurrent !== undefined}
        >
            {content}
        </LinkItem>
    );
};

// Where the reader can go from here, in the order the library is learned: the one thing that has
// to be done before any of it can be used, the guides that are read through rather than looked
// up, the primitives everything else is drawn by, and then the components themselves. It is read
// down rather than picked over, so the links are written without icons, which would say nothing
// the labels have not already said
const sections: SidebarSection[] = [
    {
        title: "Overview",
        links: [
            { label: "Installation", href: "/overview/installation" },
            { label: "Changelog", href: "/overview/changelog" },
        ],
    },
    {
        // A guide is read through from the top rather than looked up, so it stands near the head
        // of the column where a reader arrives at it, rather than under the components, where the
        // length of that list would bury it
        title: "Guides",
        links: [{ label: "MCP Server", href: "/guides/mcp-server" }],
    },
    {
        title: "Primitives",
        links: [
            { label: "Color", href: "/primitives/color" },
            { label: "Size", href: "/primitives/size" },
            { label: "Typography", href: "/primitives/typography" },
        ],
    },
    {
        title: "Components",
        // Every component the library exports, named as it is imported
        links: [
            { label: "Accordion", href: "/components/accordion" },
            { label: "ActionBar", href: "/components/action-bar" },
            { label: "ActionList", href: "/components/action-list" },
            { label: "ActionMenu", href: "/components/action-menu" },
            { label: "Alert", href: "/components/alert" },
            { label: "AnchoredOverlay", href: "/components/anchored-overlay" },
            { label: "AspectRatio", href: "/components/aspect-ratio" },
            { label: "Attachment", href: "/components/attachment" },
            { label: "Autocomplete", href: "/components/autocomplete" },
            { label: "Avatar", href: "/components/avatar" },
            { label: "AvatarStack", href: "/components/avatar-stack" },
            { label: "Badge", href: "/components/badge" },
            { label: "Banner", href: "/components/banner" },
            { label: "Blankslate", href: "/components/blankslate" },
            { label: "Blockquote", href: "/components/blockquote" },
            { label: "Box", href: "/components/box" },
            { label: "Breadcrumbs", href: "/components/breadcrumbs" },
            { label: "Bubble", href: "/components/bubble" },
            { label: "Button", href: "/components/button" },
            { label: "ButtonGroup", href: "/components/button-group" },
            { label: "Calendar", href: "/components/calendar" },
            { label: "Card", href: "/components/card" },
            { label: "Carousel", href: "/components/carousel" },
            { label: "Chart", href: "/components/chart" },
            { label: "Checkbox", href: "/components/checkbox" },
            { label: "CheckboxCard", href: "/components/checkbox-card" },
            { label: "CheckboxGroup", href: "/components/checkbox-group" },
            { label: "Clipboard", href: "/components/clipboard" },
            { label: "Code", href: "/components/code" },
            { label: "CodeBlock", href: "/components/code-block" },
            { label: "CodeEditor", href: "/components/code-editor" },
            { label: "Collapsible", href: "/components/collapsible" },
            { label: "Combobox", href: "/components/combobox" },
            { label: "CommandPalette", href: "/components/command-palette" },
            { label: "ConfirmationDialog", href: "/components/confirmation-dialog" },
            { label: "ContextMenu", href: "/components/context-menu" },
            { label: "CounterLabel", href: "/components/counter-label" },
            { label: "DataTable", href: "/components/data-table" },
            { label: "DatePicker", href: "/components/date-picker" },
            { label: "Details", href: "/components/details" },
            { label: "Dialog", href: "/components/dialog" },
            { label: "Drawer", href: "/components/drawer" },
            { label: "Em", href: "/components/em" },
            { label: "EmptyState", href: "/components/empty-state" },
            { label: "FileUpload", href: "/components/file-upload" },
            { label: "FilteredActionList", href: "/components/filtered-action-list" },
            { label: "FloatingPanel", href: "/components/floating-panel" },
            { label: "Flow", href: "/components/flow" },
            { label: "FormatByte", href: "/components/format-byte" },
            { label: "FormatNumber", href: "/components/format-number" },
            { label: "FormControl", href: "/components/form-control" },
            { label: "Frame", href: "/components/frame" },
            { label: "Globe", href: "/components/globe" },
            { label: "Header", href: "/components/header" },
            { label: "Heading", href: "/components/heading" },
            { label: "Highlight", href: "/components/highlight" },
            { label: "HoverCard", href: "/components/hover-card" },
            { label: "IconButton", href: "/components/icon-button" },
            { label: "Image", href: "/components/image" },
            { label: "ImageCropper", href: "/components/image-cropper" },
            { label: "InlineEdit", href: "/components/inline-edit" },
            { label: "InlineMessage", href: "/components/inline-message" },
            { label: "JSONTreeView", href: "/components/json-tree-view" },
            { label: "KeybindingHint", href: "/components/keybinding-hint" },
            { label: "Label", href: "/components/label" },
            { label: "LabelGroup", href: "/components/label-group" },
            { label: "LayerCard", href: "/components/layer-card" },
            { label: "LayerDialog", href: "/components/layer-dialog" },
            { label: "Link", href: "/components/link" },
            { label: "List", href: "/components/list" },
            { label: "Map", href: "/components/map" },
            { label: "Mark", href: "/components/mark" },
            { label: "Markdown", href: "/components/markdown" },
            { label: "Marquee", href: "/components/marquee" },
            { label: "Message", href: "/components/message" },
            { label: "Meter", href: "/components/meter" },
            { label: "NativeSelect", href: "/components/native-select" },
            { label: "NumberInput", href: "/components/number-input" },
            { label: "PageHeader", href: "/components/page-header" },
            { label: "PageLayout", href: "/components/page-layout" },
            { label: "Pagination", href: "/components/pagination" },
            { label: "PasswordInput", href: "/components/password-input" },
            { label: "PINInput", href: "/components/pin-input" },
            { label: "Placeholder", href: "/components/placeholder" },
            { label: "Popover", href: "/components/popover" },
            { label: "Portal", href: "/components/portal" },
            { label: "Presence", href: "/components/presence" },
            { label: "ProgressBar", href: "/components/progress-bar" },
            { label: "ProgressCircle", href: "/components/progress-circle" },
            { label: "QRCode", href: "/components/qr-code" },
            { label: "Radio", href: "/components/radio" },
            { label: "RadioCard", href: "/components/radio-card" },
            { label: "RadioGroup", href: "/components/radio-group" },
            { label: "Rating", href: "/components/rating" },
            { label: "RelativeTime", href: "/components/relative-time" },
            { label: "Resizable", href: "/components/resizable" },
            { label: "RichTextEditor", href: "/components/rich-text-editor" },
            { label: "ScrollableRegion", href: "/components/scrollable-region" },
            { label: "SegmentedControl", href: "/components/segmented-control" },
            { label: "Select", href: "/components/select" },
            { label: "SelectPanel", href: "/components/select-panel" },
            { label: "Separator", href: "/components/separator" },
            { label: "SkeletonAvatar", href: "/components/skeleton-avatar" },
            { label: "SkeletonBox", href: "/components/skeleton-box" },
            { label: "SkeletonText", href: "/components/skeleton-text" },
            { label: "Slider", href: "/components/slider" },
            { label: "Spinner", href: "/components/spinner" },
            { label: "Stack", href: "/components/stack" },
            { label: "StateLabel", href: "/components/state-label" },
            { label: "StatisticCard", href: "/components/statistic-card" },
            { label: "Status", href: "/components/status" },
            { label: "Steps", href: "/components/steps" },
            { label: "Strong", href: "/components/strong" },
            { label: "Swap", href: "/components/swap" },
            { label: "Switch", href: "/components/switch" },
            { label: "TableOfContents", href: "/components/table-of-contents" },
            { label: "Tabs", href: "/components/tabs" },
            { label: "TagInput", href: "/components/tag-input" },
            { label: "Text", href: "/components/text" },
            { label: "Textarea", href: "/components/textarea" },
            { label: "TextInput", href: "/components/text-input" },
            { label: "Timeline", href: "/components/timeline" },
            { label: "Timer", href: "/components/timer" },
            { label: "Toast", href: "/components/toast" },
            { label: "Token", href: "/components/token" },
            { label: "Tooltip", href: "/components/tooltip" },
            { label: "TopicTag", href: "/components/topic-tag" },
            { label: "Tour", href: "/components/tour" },
            { label: "TreeView", href: "/components/tree-view" },
        ],
    },
];

// What stands in the column beside the page: where else the reader can go, collected under the
// headings that tell one part of the site from the next. `PageLayout` picks its regions out of its
// children by the component they were written as, so the column itself is a `PageLayout.Sidebar`
// the layout writes, and this is what is put inside it.
//
// The row across the top already says what the site is, so the heading naming the list is left to
// a screen reader rather than said a second time. The column is a landmark of its own, named by
// that same heading, so a reader moving by landmark and one moving by heading both arrive at it
const Sidebar = () => {
    const { pathname } = useLocation();
    const headingId = React.useId();

    return (
        <Stack gap="normal">
            <nav aria-labelledby={headingId}>
                <ActionList>
                    <ActionList.Heading as="h2" id={headingId} visuallyHidden>
                        Base UI
                    </ActionList.Heading>
                    {/* Every group but the first is set apart from what comes before by a line,
                        and the first has nothing above it to be set apart from. The list is
                        named an h2, so each group is headed one level under it */}
                    {sections.map(({ title, links }, index) => (
                        <React.Fragment key={title}>
                            {index === 0 ? null : <ActionList.Divider />}
                            <ActionList.Group>
                                <ActionList.GroupHeading as="h3">{title}</ActionList.GroupHeading>
                                {links.map((link) => renderLink(link, pathname))}
                            </ActionList.Group>
                        </React.Fragment>
                    ))}
                </ActionList>
            </nav>
        </Stack>
    );
};

export default Sidebar;
