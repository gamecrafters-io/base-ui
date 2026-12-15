import type { StoryFn, Meta } from "@storybook/react-vite";
import { ImageCropper } from ".";
import type { ImageCropperProps } from "./ImageCropper.types";

// A picture drawn on the page rather than fetched over the network, so the stories stand up with
// nothing behind them. It is lopsided on purpose, with the sun off to one side, so that a turn or
// a mirroring of it shows
const PICTURE =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
            <rect width="1600" height="900" fill="#0969da" />
            <circle cx="1200" cy="250" r="110" fill="#ffd642" />
            <path d="M0 900 480 360l320 320 240-240 560 460z" fill="#1a7f37" />
            <path d="M0 900 280 620l300 280z" fill="#116329" />
        </svg>`,
    );

// The image and the selection drawn over it, which every cropper below is drawn from. The image
// is given its size, so the viewport holds the room for it before it has loaded
const Parts = () => (
    <ImageCropper.Viewport>
        <ImageCropper.Image src={PICTURE} width={1600} height={900} />
        <ImageCropper.Selection />
    </ImageCropper.Viewport>
);

export default {
    title: "Components/ImageCropper",
    component: ImageCropper,
} as Meta<typeof ImageCropper>;

export const Default: StoryFn<typeof ImageCropper> = () => (
    <ImageCropper>
        <Parts />
    </ImageCropper>
);

Default.parameters = {
    layout: "centered",
};

export const Playground: StoryFn<ImageCropperProps> = (args) => (
    <ImageCropper {...args}>
        <Parts />
    </ImageCropper>
);

Playground.args = {
    cropShape: "rectangle",
    fixedCropArea: false,
    defaultZoom: 1,
    minZoom: 1,
    maxZoom: 5,
    zoomStep: 0.1,
    zoomSensitivity: 2,
    defaultRotation: 0,
    minWidth: 40,
    minHeight: 40,
    nudgeStep: 1,
    nudgeStepShift: 10,
    nudgeStepCtrl: 50,
};

Playground.argTypes = {
    aspectRatio: {
        control: {
            type: "number",
            min: 0.25,
            max: 4,
            step: 0.25,
        },
        description: "Holds the selection to this width over its height, or to any shape if not",
    },
    cropShape: {
        control: {
            type: "radio",
        },
        options: ["rectangle", "circle"],
        description: "Draws the selection round, held to a square, for a picture shown round",
    },
    fixedCropArea: {
        control: {
            type: "boolean",
        },
        description: "Holds the selection still and moves the image about beneath it instead",
    },
    defaultZoom: {
        control: {
            type: "number",
            min: 1,
            step: 0.1,
        },
        description: "How far the image starts out zoomed, where it keeps hold of the zoom itself",
    },
    minZoom: {
        control: {
            type: "number",
            min: 0.1,
            step: 0.1,
        },
        description: "The least the image can be zoomed",
    },
    maxZoom: {
        control: {
            type: "number",
            min: 1,
            step: 0.5,
        },
        description: "The most the image can be zoomed",
    },
    zoomStep: {
        control: {
            type: "number",
            min: 0.01,
            step: 0.05,
        },
        description:
            "How far one turn of the wheel, or one press of plus or minus, zooms the image",
    },
    zoomSensitivity: {
        control: {
            type: "number",
            min: 0,
            step: 0.5,
        },
        description: "How hard a pinch zooms the image, as a power of how far the fingers moved",
    },
    defaultRotation: {
        control: {
            type: "number",
            min: 0,
            max: 360,
            step: 15,
        },
        description: "How far the image starts out turned, in degrees clockwise",
    },
    minWidth: {
        control: {
            type: "number",
            min: 1,
        },
        description: "The narrowest the selection can be, in the viewport's pixels",
    },
    minHeight: {
        control: {
            type: "number",
            min: 1,
        },
        description: "The shortest the selection can be, in the viewport's pixels",
    },
    maxWidth: {
        control: {
            type: "number",
            min: 1,
        },
        description: "The widest the selection can be, in the viewport's pixels",
    },
    maxHeight: {
        control: {
            type: "number",
            min: 1,
        },
        description: "The tallest the selection can be, in the viewport's pixels",
    },
    nudgeStep: {
        control: {
            type: "number",
            min: 1,
        },
        description: "How far an arrow key moves the selection, in pixels",
    },
    nudgeStepShift: {
        control: {
            type: "number",
            min: 1,
        },
        description: "How far an arrow key moves the selection with Shift held",
    },
    nudgeStepCtrl: {
        control: {
            type: "number",
            min: 1,
        },
        description: "How far an arrow key moves the selection with Control or Command held",
    },
    initialCrop: {
        table: {
            disable: true,
        },
    },
    zoom: {
        table: {
            disable: true,
        },
    },
    rotation: {
        table: {
            disable: true,
        },
    },
    flip: {
        table: {
            disable: true,
        },
    },
    defaultFlip: {
        table: {
            disable: true,
        },
    },
    id: {
        table: {
            disable: true,
        },
    },
    ids: {
        table: {
            disable: true,
        },
    },
    translations: {
        table: {
            disable: true,
        },
    },
    children: {
        table: {
            disable: true,
        },
    },
};

Playground.parameters = {
    layout: "centered",
};
