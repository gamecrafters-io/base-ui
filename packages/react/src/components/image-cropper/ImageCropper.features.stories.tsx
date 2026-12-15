import * as React from "react";
import type { StoryFn } from "@storybook/react-vite";
import {
    ArrowResetRegular,
    CropRegular,
    FlipHorizontalRegular,
    FlipVerticalRegular,
    RotateLeftRegular,
    RotateRightRegular,
    ZoomInRegular,
    ZoomOutRegular,
} from "@gamecrafters/base-ui-icons";
import { Button } from "../button";
import { ButtonGroup } from "../button-group";
import { IconButton } from "../icon-button";
import { Image } from "../image";
import { SegmentedControl } from "../segmented-control";
import { Slider } from "../slider";
import { Stack } from "../stack";
import { Text } from "../text";
import { IMAGE_CROPPER_HANDLES, ImageCropper, useImageCropper } from ".";
import type {
    ImageCropperCropData,
    ImageCropperFlip,
    UseImageCropperReturn,
} from "./ImageCropper.types";

const classes = {
    // Gives the cropped picture a box of its own, square like the crop it was cut from
    preview: "w-[var(--base-size-128)] h-[var(--base-size-128)]",
    readout: "tabular-nums",
};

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

const RATIOS: { label: string; value: number | undefined }[] = [
    { label: "Free", value: undefined },
    { label: "1:1", value: 1 },
    { label: "4:3", value: 4 / 3 },
    { label: "16:9", value: 16 / 9 },
];

export default {
    title: "Components/ImageCropper/Features",
    parameters: {
        layout: "centered",
    },
};

// The image and the selection drawn over it, which every cropper below is drawn from unless it
// says otherwise. The image is given its size, so the viewport holds the room for it before it
// has loaded
const Parts = () => (
    <ImageCropper.Viewport>
        <ImageCropper.Image src={PICTURE} width={1600} height={900} />
        <ImageCropper.Selection />
    </ImageCropper.Viewport>
);

// Buttons that zoom, turn and mirror the image, working whichever cropper they are handed. The
// mirroring is a state the image is either in or not, so those buttons read as pressed while it is
const Toolbar = ({ imageCropper }: { imageCropper: UseImageCropperReturn }) => (
    <ButtonGroup>
        <IconButton
            icon={ZoomOutRegular}
            aria-label="Zoom out"
            onClick={() => imageCropper.zoomBy(-0.25)}
        />
        <IconButton
            icon={ZoomInRegular}
            aria-label="Zoom in"
            onClick={() => imageCropper.zoomBy(0.25)}
        />
        <IconButton
            icon={RotateLeftRegular}
            aria-label="Rotate left"
            onClick={() => imageCropper.rotateBy(-90)}
        />
        <IconButton
            icon={RotateRightRegular}
            aria-label="Rotate right"
            onClick={() => imageCropper.rotateBy(90)}
        />
        <IconButton
            icon={FlipHorizontalRegular}
            aria-label="Flip horizontally"
            aria-pressed={imageCropper.flip.horizontal}
            onClick={() => imageCropper.flipHorizontally()}
        />
        <IconButton
            icon={FlipVerticalRegular}
            aria-label="Flip vertically"
            aria-pressed={imageCropper.flip.vertical}
            onClick={() => imageCropper.flipVertically()}
        />
    </ButtonGroup>
);

// The Parts Written Out In Full: the handles the selection is resized by and the grids laid over
// it, which a selection given no children draws for itself. Drag the selection or a handle, or
// focus the selection and use the arrow keys, with Alt to resize it
export const Basic: StoryFn<typeof ImageCropper> = () => (
    <ImageCropper>
        <ImageCropper.Viewport>
            <ImageCropper.Image src={PICTURE} width={1600} height={900} />
            <ImageCropper.Selection>
                {IMAGE_CROPPER_HANDLES.map((position) => (
                    <ImageCropper.Handle key={position} position={position} />
                ))}
                <ImageCropper.Grid axis="horizontal" />
                <ImageCropper.Grid axis="vertical" />
            </ImageCropper.Selection>
        </ImageCropper.Viewport>
    </ImageCropper>
);

// Held To A Ratio, which the selection keeps to however it is resized. A new ratio reshapes the
// selection about its middle, and Shift holds a free selection to its shape while it is resized
export const AspectRatio: StoryFn<typeof ImageCropper> = () => {
    const [selected, setSelected] = React.useState(1);

    return (
        <ImageCropper aspectRatio={RATIOS[selected].value}>
            <SegmentedControl aria-label="Aspect ratio" size="small" onChange={setSelected}>
                {RATIOS.map(({ label }, index) => (
                    <SegmentedControl.Button key={label} selected={index === selected}>
                        {label}
                    </SegmentedControl.Button>
                ))}
            </SegmentedControl>
            <Parts />
        </ImageCropper>
    );
};

// Cut Round, for a picture shown round: an avatar, say. The selection is held to a square and
// drawn as a circle, and what is cut out is the square
export const Circle: StoryFn<typeof ImageCropper> = () => (
    <ImageCropper cropShape="circle">
        <Parts />
    </ImageCropper>
);

// A Selection Held Still, with the image dragged, wheeled or pinched about beneath it instead,
// the way a profile picture is framed. The arrow keys pan the image too
export const Fixed: StoryFn<typeof ImageCropper> = () => (
    <ImageCropper cropShape="circle" fixedCropArea defaultZoom={1.5}>
        <Parts />
    </ImageCropper>
);

// Starting Where It Is Told To, in the viewport's pixels from its top-left corner, and held
// within what the cropper allows
export const InitialCrop: StoryFn<typeof ImageCropper> = () => (
    <ImageCropper initialCrop={{ x: 40, y: 30, width: 200, height: 150 }}>
        <Parts />
    </ImageCropper>
);

// Held Between Sizes, so the selection can be made no smaller than 120 pixels by 80 and no
// larger than 320 by 200
export const MinMaxSize: StoryFn<typeof ImageCropper> = () => (
    <ImageCropper minWidth={120} minHeight={80} maxWidth={320} maxHeight={200}>
        <Parts />
    </ImageCropper>
);

// Zoomed Within Limits, from the picture filling the viewport to twice that, a quarter at a time
// on the wheel or with plus and minus
export const ZoomLimits: StoryFn<typeof ImageCropper> = () => (
    <ImageCropper minZoom={1} maxZoom={2} zoomStep={0.25}>
        <Parts />
        <ImageCropper.Context>
            {(imageCropper) => (
                <Text size="small" className={classes.readout}>
                    {`Zoom ${imageCropper.zoom.toFixed(2)}x`}
                </Text>
            )}
        </ImageCropper.Context>
    </ImageCropper>
);

// Where The Caller Keeps Hold Of The Zoom, so a slider beside the image follows the wheel and a
// pinch as well as zooming the image itself
export const ControlledZoom: StoryFn<typeof ImageCropper> = () => {
    const [zoom, setZoom] = React.useState(1);

    return (
        <ImageCropper zoom={zoom} maxZoom={3} onZoomChange={setZoom}>
            <Parts />
            <Slider
                aria-label="Zoom"
                min={1}
                max={3}
                step={0.01}
                value={zoom}
                onChange={setZoom}
                block
            />
        </ImageCropper>
    );
};

// Where The Caller Keeps Hold Of The Turn, from a slider running round the whole revolution and
// buttons that turn the image a quarter at a time
export const Rotation: StoryFn<typeof ImageCropper> = () => {
    const [rotation, setRotation] = React.useState(0);

    return (
        <ImageCropper rotation={rotation} onRotationChange={setRotation}>
            <Parts />
            <ButtonGroup>
                <IconButton
                    icon={RotateLeftRegular}
                    aria-label="Rotate left"
                    onClick={() => setRotation((current) => (current + 270) % 360)}
                />
                <IconButton
                    icon={RotateRightRegular}
                    aria-label="Rotate right"
                    onClick={() => setRotation((current) => (current + 90) % 360)}
                />
            </ButtonGroup>
            <Slider
                aria-label="Rotation"
                min={0}
                max={360}
                value={rotation}
                onChange={setRotation}
                block
            />
        </ImageCropper>
    );
};

// Where The Caller Keeps Hold Of The Mirroring, from toggle buttons standing beside the image
export const Flip: StoryFn<typeof ImageCropper> = () => {
    const [flip, setFlip] = React.useState<ImageCropperFlip>({
        horizontal: false,
        vertical: false,
    });

    return (
        <ImageCropper flip={flip} onFlipChange={setFlip}>
            <Parts />
            <ButtonGroup>
                <IconButton
                    icon={FlipHorizontalRegular}
                    aria-label="Flip horizontally"
                    aria-pressed={flip.horizontal}
                    onClick={() => setFlip({ ...flip, horizontal: !flip.horizontal })}
                />
                <IconButton
                    icon={FlipVerticalRegular}
                    aria-label="Flip vertically"
                    aria-pressed={flip.vertical}
                    onClick={() => setFlip({ ...flip, vertical: !flip.vertical })}
                />
            </ButtonGroup>
        </ImageCropper>
    );
};

// Read From Its Context, by controls and a readout standing among the parts of a cropper that
// was not built from the hook
export const Context: StoryFn<typeof ImageCropper> = () => (
    <ImageCropper>
        <Parts />
        <ImageCropper.Context>
            {(imageCropper) => {
                const { x, y, width, height } = imageCropper.crop;

                return (
                    <>
                        <Toolbar imageCropper={imageCropper} />
                        <Text size="small" className={classes.readout}>
                            {`Zoom ${imageCropper.zoom.toFixed(2)}x, turned ` +
                                `${imageCropper.rotation} degrees, cropping ${Math.round(width)} ` +
                                `by ${Math.round(height)} at ${Math.round(x)}, ${Math.round(y)}`}
                        </Text>
                    </>
                );
            }}
        </ImageCropper.Context>
    </ImageCropper>
);

// Taken Back To How It Started: the zoom, the turn, the mirroring and the pan, with the selection
// drawn afresh
export const Reset: StoryFn<typeof ImageCropper> = () => (
    <ImageCropper>
        <Parts />
        <ImageCropper.Context>
            {(imageCropper) => (
                <Stack direction="horizontal" gap="condensed" wrap="wrap">
                    <Toolbar imageCropper={imageCropper} />
                    <Button leadingVisual={ArrowResetRegular} onClick={imageCropper.reset}>
                        Reset
                    </Button>
                </Stack>
            )}
        </ImageCropper.Context>
    </ImageCropper>
);

// Built From The Hook, so the controls that zoom, turn and mirror the image can stand anywhere on
// the page rather than among its parts
export const RootProvider: StoryFn<typeof ImageCropper> = () => {
    const imageCropper = useImageCropper();

    return (
        <Stack gap="condensed" align="start">
            <Toolbar imageCropper={imageCropper} />
            <ImageCropper.RootProvider value={imageCropper}>
                <Parts />
            </ImageCropper.RootProvider>
            <Text size="small" className={classes.readout}>
                {`Zoom ${imageCropper.zoom.toFixed(2)}x, turned ${imageCropper.rotation} degrees`}
            </Text>
        </Stack>
    );
};

// Cut Out And Shown, where the crop is cut out of the picture at its own resolution, turned and
// mirrored the way it is shown, along with where it lies on the picture itself
export const CropPreview: StoryFn<typeof ImageCropper> = () => {
    const imageCropper = useImageCropper({ aspectRatio: 1 });
    const [preview, setPreview] = React.useState<string | null>(null);
    const [data, setData] = React.useState<ImageCropperCropData | null>(null);

    const crop = async () => {
        const result = await imageCropper.getCroppedImage({ output: "dataUrl" });

        setPreview(typeof result === "string" ? result : null);
        setData(imageCropper.getCropData());
    };

    return (
        <Stack gap="condensed" align="start">
            <ImageCropper.RootProvider value={imageCropper}>
                <Parts />
                <Stack direction="horizontal" gap="condensed" wrap="wrap">
                    <Toolbar imageCropper={imageCropper} />
                    <Button variant="primary" leadingVisual={CropRegular} onClick={crop}>
                        Crop
                    </Button>
                </Stack>
            </ImageCropper.RootProvider>
            {preview && (
                <Image src={preview} alt="The cropped picture" className={classes.preview} />
            )}
            {data && (
                <Text size="small" className={classes.readout}>
                    {`${data.outputSize.width} by ${data.outputSize.height} pixels, taken from ` +
                        `${data.width} by ${data.height} at ${data.x}, ${data.y} on the picture`}
                </Text>
            )}
        </Stack>
    );
};

// Which ways the image is mirrored, put into words
const describeFlip = ({ horizontal, vertical }: ImageCropperFlip) => {
    if (horizontal && vertical) {
        return "Flipped both ways";
    }

    if (horizontal || vertical) {
        return `Flipped ${horizontal ? "horizontally" : "vertically"}`;
    }

    return "Not flipped";
};

// Listening For Changes, where every change made to the selection or the image is written out
// as it happens, the latest first
export const Events: StoryFn<typeof ImageCropper> = () => {
    const [events, setEvents] = React.useState<string[]>([]);

    const log = (event: string) => setEvents((current) => [event, ...current].slice(0, 5));

    return (
        <ImageCropper
            onCropChange={({ x, y, width, height }) =>
                log(
                    `Crop ${Math.round(width)} by ${Math.round(height)} at ` +
                        `${Math.round(x)}, ${Math.round(y)}`,
                )
            }
            onZoomChange={(zoom) => log(`Zoom ${zoom.toFixed(2)}x`)}
            onRotationChange={(rotation) => log(`Rotation ${rotation} degrees`)}
            onFlipChange={(flip) => log(describeFlip(flip))}
        >
            <Parts />
            <ImageCropper.Context>
                {(imageCropper) => <Toolbar imageCropper={imageCropper} />}
            </ImageCropper.Context>
            <Stack gap="none">
                {events.map((event, index) => (
                    <Text key={index} size="small" className={classes.readout}>
                        {event}
                    </Text>
                ))}
            </Stack>
        </ImageCropper>
    );
};
