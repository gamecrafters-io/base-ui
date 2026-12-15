import * as React from "react";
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
import {
    Avatar,
    Button,
    ButtonGroup,
    Heading,
    IconButton,
    ImageCropper as ImageCropperComponent,
    SegmentedControl,
    Slider,
    Stack,
    Text,
    useImageCropper,
} from "@gamecrafters/base-ui/react";
import ComponentExamples from "./ComponentExamples";
import ComponentProps from "./ComponentProps";
import type { ComponentExample } from "./ComponentExamples.types";
import type { ComponentPropGroup } from "./ComponentProps.types";

const classes = {
    // The prose is read, the tables below it are looked through, so only the prose is held to a
    // measure
    prose: "max-w-[46rem]",
    // A cropper is drawn as wide as a dialog's content, and the picture is laid across that width
    // at its own proportions, so a square one stands as tall as it is wide. Each example is given a
    // narrower column to stand in, which keeps the picture and the controls under it on the one
    // screen. The column is the page's own furniture, as the card around it is, so the listings
    // beneath leave it out
    frame: "w-[var(--overlay-width-small)] max-w-full",
};

// Where the picture is fetched from. It is the one the avatar pages are drawn with, so whoever is
// shown here and whoever is shown there are the same person, and a picture cut down to stand in an
// avatar is what a cropper is most often reached for
const source = "https://avatars.githubusercontent.com/u/7143434?v=4";

// What every example has to have in hand before it can be drawn. The address is written once and
// reached for by each of them, rather than run out along a line that would then have to be read
// across
const sourceSetup = `const source = "https://avatars.githubusercontent.com/u/7143434?v=4";`;

// The plainest cropper there is: the viewport the picture is shown in, the picture, and the
// selection laid over it, which draws its own handles and grid. Nothing is said with a prop, so the
// selection starts out in the middle of the picture and can be drawn to any shape.
//
// The page and the component it is about are both called ImageCropper, so the component is brought
// in under a name saying which of the two it is. The listing beneath says ImageCropper, as an
// application importing it would
const defaultPreview = (
    <ImageCropperComponent className={classes.frame}>
        <ImageCropperComponent.Viewport>
            <ImageCropperComponent.Image src={source} />
            <ImageCropperComponent.Selection />
        </ImageCropperComponent.Viewport>
    </ImageCropperComponent>
);

// The same example as it is written, which is what a reader takes away with them. Nothing on the
// page runs what it is showing, so the two are kept in step by hand
const defaultCode = `<ImageCropper>
    <ImageCropper.Viewport>
        <ImageCropper.Image src={source} />
        <ImageCropper.Selection />
    </ImageCropper.Viewport>
</ImageCropper>`;

// The ratios a selection can be held to, and none at all
const ratios = [
    { label: "Free", value: undefined },
    { label: "1:1", value: 1 },
    { label: "4:3", value: 4 / 3 },
    { label: "16:9", value: 16 / 9 },
];

// A selection held to whichever ratio is picked above the picture. It is a component of its own,
// since which ratio was picked has to be kept somewhere for the cropper to be handed it
const AspectRatioPreview = () => {
    const [selected, setSelected] = React.useState(1);

    return (
        <ImageCropperComponent aspectRatio={ratios[selected].value} className={classes.frame}>
            <SegmentedControl aria-label="Aspect ratio" onChange={setSelected}>
                {ratios.map(({ label }, index) => (
                    <SegmentedControl.Button key={label} selected={index === selected}>
                        {label}
                    </SegmentedControl.Button>
                ))}
            </SegmentedControl>
            <ImageCropperComponent.Viewport>
                <ImageCropperComponent.Image src={source} />
                <ImageCropperComponent.Selection />
            </ImageCropperComponent.Viewport>
        </ImageCropperComponent>
    );
};

const aspectRatioSetup = `${sourceSetup}
const ratios = [
    { label: "Free", value: undefined },
    { label: "1:1", value: 1 },
    { label: "4:3", value: 4 / 3 },
    { label: "16:9", value: 16 / 9 },
];

const [selected, setSelected] = React.useState(1);`;

const aspectRatioCode = `<ImageCropper aspectRatio={ratios[selected].value}>
    <SegmentedControl aria-label="Aspect ratio" onChange={setSelected}>
        {ratios.map(({ label }, index) => (
            <SegmentedControl.Button key={label} selected={index === selected}>
                {label}
            </SegmentedControl.Button>
        ))}
    </SegmentedControl>
    <ImageCropper.Viewport>
        <ImageCropper.Image src={source} />
        <ImageCropper.Selection />
    </ImageCropper.Viewport>
</ImageCropper>`;

// A selection drawn round, for a picture that is shown round
const circlePreview = (
    <ImageCropperComponent cropShape="circle" className={classes.frame}>
        <ImageCropperComponent.Viewport>
            <ImageCropperComponent.Image src={source} />
            <ImageCropperComponent.Selection />
        </ImageCropperComponent.Viewport>
    </ImageCropperComponent>
);

const circleCode = `<ImageCropper cropShape="circle">
    <ImageCropper.Viewport>
        <ImageCropper.Image src={source} />
        <ImageCropper.Selection />
    </ImageCropper.Viewport>
</ImageCropper>`;

// A selection that starts out where it is told rather than in the middle of the picture
const initialCropPreview = (
    <ImageCropperComponent
        initialCrop={{ x: 50, y: 30, width: 200, height: 120 }}
        className={classes.frame}
    >
        <ImageCropperComponent.Viewport>
            <ImageCropperComponent.Image src={source} />
            <ImageCropperComponent.Selection />
        </ImageCropperComponent.Viewport>
    </ImageCropperComponent>
);

const initialCropCode = `<ImageCropper initialCrop={{ x: 50, y: 30, width: 200, height: 120 }}>
    <ImageCropper.Viewport>
        <ImageCropper.Image src={source} />
        <ImageCropper.Selection />
    </ImageCropper.Viewport>
</ImageCropper>`;

// A selection that can be made no smaller than one size and no larger than another
const minMaxSizePreview = (
    <ImageCropperComponent
        minWidth={80}
        minHeight={80}
        maxWidth={200}
        maxHeight={200}
        className={classes.frame}
    >
        <ImageCropperComponent.Viewport>
            <ImageCropperComponent.Image src={source} />
            <ImageCropperComponent.Selection />
        </ImageCropperComponent.Viewport>
    </ImageCropperComponent>
);

const minMaxSizeCode = `<ImageCropper minWidth={80} minHeight={80} maxWidth={200} maxHeight={200}>
    <ImageCropper.Viewport>
        <ImageCropper.Image src={source} />
        <ImageCropper.Selection />
    </ImageCropper.Viewport>
</ImageCropper>`;

// A selection given the parts it draws rather than drawing its own, which here is a handle at each
// corner and none along the edges. The handles are written out one by one, since which of them
// are drawn is the whole of what the example is showing
const partsPreview = (
    <ImageCropperComponent className={classes.frame}>
        <ImageCropperComponent.Viewport>
            <ImageCropperComponent.Image src={source} />
            <ImageCropperComponent.Selection>
                <ImageCropperComponent.Handle position="nw" />
                <ImageCropperComponent.Handle position="ne" />
                <ImageCropperComponent.Handle position="se" />
                <ImageCropperComponent.Handle position="sw" />
                <ImageCropperComponent.Grid axis="horizontal" />
                <ImageCropperComponent.Grid axis="vertical" />
            </ImageCropperComponent.Selection>
        </ImageCropperComponent.Viewport>
    </ImageCropperComponent>
);

const partsCode = `<ImageCropper>
    <ImageCropper.Viewport>
        <ImageCropper.Image src={source} />
        <ImageCropper.Selection>
            <ImageCropper.Handle position="nw" />
            <ImageCropper.Handle position="ne" />
            <ImageCropper.Handle position="se" />
            <ImageCropper.Handle position="sw" />
            <ImageCropper.Grid axis="horizontal" />
            <ImageCropper.Grid axis="vertical" />
        </ImageCropper.Selection>
    </ImageCropper.Viewport>
</ImageCropper>`;

// A selection held where it is drawn, with the picture moved about beneath it instead. It starts
// out zoomed in, since a picture no larger than the viewport has nowhere beneath the selection to
// be moved to
const fixedPreview = (
    <ImageCropperComponent
        cropShape="circle"
        fixedCropArea
        defaultZoom={1.5}
        className={classes.frame}
    >
        <ImageCropperComponent.Viewport>
            <ImageCropperComponent.Image src={source} />
            <ImageCropperComponent.Selection />
        </ImageCropperComponent.Viewport>
    </ImageCropperComponent>
);

const fixedCode = `<ImageCropper cropShape="circle" fixedCropArea defaultZoom={1.5}>
    <ImageCropper.Viewport>
        <ImageCropper.Image src={source} />
        <ImageCropper.Selection />
    </ImageCropper.Viewport>
</ImageCropper>`;

// A picture that can be zoomed no further than twice its size, a quarter at a time
const zoomLimitsPreview = (
    <ImageCropperComponent maxZoom={2} zoomStep={0.25} className={classes.frame}>
        <ImageCropperComponent.Viewport>
            <ImageCropperComponent.Image src={source} />
            <ImageCropperComponent.Selection />
        </ImageCropperComponent.Viewport>
    </ImageCropperComponent>
);

const zoomLimitsCode = `<ImageCropper maxZoom={2} zoomStep={0.25}>
    <ImageCropper.Viewport>
        <ImageCropper.Image src={source} />
        <ImageCropper.Selection />
    </ImageCropper.Viewport>
</ImageCropper>`;

// The zoom held by whoever is drawing the cropper rather than by the cropper, with a slider beside
// the picture that it is handed to and read back from. It is a component of its own, since the zoom
// has to be kept somewhere for the two to share it
const ControlledZoomPreview = () => {
    const [zoom, setZoom] = React.useState(1);

    return (
        <ImageCropperComponent
            zoom={zoom}
            maxZoom={3}
            onZoomChange={setZoom}
            className={classes.frame}
        >
            <ImageCropperComponent.Viewport>
                <ImageCropperComponent.Image src={source} />
                <ImageCropperComponent.Selection />
            </ImageCropperComponent.Viewport>
            <Slider
                aria-label="Zoom"
                min={1}
                max={3}
                step={0.01}
                value={zoom}
                onChange={setZoom}
                block
            />
        </ImageCropperComponent>
    );
};

const controlledZoomSetup = `${sourceSetup}

const [zoom, setZoom] = React.useState(1);`;

const controlledZoomCode = `<ImageCropper zoom={zoom} maxZoom={3} onZoomChange={setZoom}>
    <ImageCropper.Viewport>
        <ImageCropper.Image src={source} />
        <ImageCropper.Selection />
    </ImageCropper.Viewport>
    <Slider aria-label="Zoom" min={1} max={3} step={0.01} value={zoom} onChange={setZoom} block />
</ImageCropper>`;

// The turn held by whoever is drawing the cropper, from buttons turning the picture a quarter at a
// time and a slider taking it the whole way round. The buttons are a toolbar, which is one stop
// for the tab key rather than one each
const RotationPreview = () => {
    const [rotation, setRotation] = React.useState(0);

    return (
        <ImageCropperComponent
            rotation={rotation}
            onRotationChange={setRotation}
            className={classes.frame}
        >
            <ImageCropperComponent.Viewport>
                <ImageCropperComponent.Image src={source} />
                <ImageCropperComponent.Selection />
            </ImageCropperComponent.Viewport>
            <ButtonGroup role="toolbar" aria-label="Rotation">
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
        </ImageCropperComponent>
    );
};

const rotationSetup = `${sourceSetup}

const [rotation, setRotation] = React.useState(0);`;

const rotationCode = `<ImageCropper rotation={rotation} onRotationChange={setRotation}>
    <ImageCropper.Viewport>
        <ImageCropper.Image src={source} />
        <ImageCropper.Selection />
    </ImageCropper.Viewport>
    <ButtonGroup role="toolbar" aria-label="Rotation">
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
    <Slider aria-label="Rotation" min={0} max={360} value={rotation} onChange={setRotation} block />
</ImageCropper>`;

// Which ways the picture is mirrored, held by whoever is drawing the cropper. Each way is a state
// the picture is either in or not, so its button is a toggle, said to a screen reader to be
// pressed while it is. The picture itself is what shows it to a reader who can see it
const FlipPreview = () => {
    const [flip, setFlip] = React.useState({ horizontal: false, vertical: false });

    return (
        <ImageCropperComponent flip={flip} onFlipChange={setFlip} className={classes.frame}>
            <ImageCropperComponent.Viewport>
                <ImageCropperComponent.Image src={source} />
                <ImageCropperComponent.Selection />
            </ImageCropperComponent.Viewport>
            <ButtonGroup role="toolbar" aria-label="Flip">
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
        </ImageCropperComponent>
    );
};

const flipSetup = `${sourceSetup}

const [flip, setFlip] = React.useState({ horizontal: false, vertical: false });`;

const flipCode = `<ImageCropper flip={flip} onFlipChange={setFlip}>
    <ImageCropper.Viewport>
        <ImageCropper.Image src={source} />
        <ImageCropper.Selection />
    </ImageCropper.Viewport>
    <ButtonGroup role="toolbar" aria-label="Flip">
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
</ImageCropper>`;

// Buttons and a readout standing among the parts, handed the cropper as it stands by its context
// part rather than by a hook the caller is holding
const contextPreview = (
    <ImageCropperComponent className={classes.frame}>
        <ImageCropperComponent.Viewport>
            <ImageCropperComponent.Image src={source} />
            <ImageCropperComponent.Selection />
        </ImageCropperComponent.Viewport>
        <ImageCropperComponent.Context>
            {(imageCropper) => (
                <Stack direction="horizontal" gap="condensed" align="center">
                    <ButtonGroup role="toolbar" aria-label="Zoom">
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
                    </ButtonGroup>
                    <Text size="small">Zoomed {imageCropper.zoom.toFixed(2)}x</Text>
                </Stack>
            )}
        </ImageCropperComponent.Context>
    </ImageCropperComponent>
);

const contextCode = `<ImageCropper>
    <ImageCropper.Viewport>
        <ImageCropper.Image src={source} />
        <ImageCropper.Selection />
    </ImageCropper.Viewport>
    <ImageCropper.Context>
        {(imageCropper) => (
            <Stack direction="horizontal" gap="condensed" align="center">
                <ButtonGroup role="toolbar" aria-label="Zoom">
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
                </ButtonGroup>
                <Text size="small">Zoomed {imageCropper.zoom.toFixed(2)}x</Text>
            </Stack>
        )}
    </ImageCropper.Context>
</ImageCropper>`;

// Buttons that zoom, turn and mirror the picture, and one that takes all of it back again. The
// buttons that change the picture are written out alongside the one that undoes them, since a reset
// with nothing to undo has nothing to show
const resetPreview = (
    <ImageCropperComponent className={classes.frame}>
        <ImageCropperComponent.Viewport>
            <ImageCropperComponent.Image src={source} />
            <ImageCropperComponent.Selection />
        </ImageCropperComponent.Viewport>
        <ImageCropperComponent.Context>
            {(imageCropper) => (
                <Stack direction="horizontal" gap="condensed" wrap="wrap">
                    <ButtonGroup role="toolbar" aria-label="Picture">
                        <IconButton
                            icon={ZoomInRegular}
                            aria-label="Zoom in"
                            onClick={() => imageCropper.zoomBy(0.25)}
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
                    </ButtonGroup>
                    <Button leadingVisual={ArrowResetRegular} onClick={() => imageCropper.reset()}>
                        Reset
                    </Button>
                </Stack>
            )}
        </ImageCropperComponent.Context>
    </ImageCropperComponent>
);

const resetCode = `<ImageCropper>
    <ImageCropper.Viewport>
        <ImageCropper.Image src={source} />
        <ImageCropper.Selection />
    </ImageCropper.Viewport>
    <ImageCropper.Context>
        {(imageCropper) => (
            <Stack direction="horizontal" gap="condensed" wrap="wrap">
                <ButtonGroup role="toolbar" aria-label="Picture">
                    <IconButton
                        icon={ZoomInRegular}
                        aria-label="Zoom in"
                        onClick={() => imageCropper.zoomBy(0.25)}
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
                </ButtonGroup>
                <Button leadingVisual={ArrowResetRegular} onClick={() => imageCropper.reset()}>
                    Reset
                </Button>
            </Stack>
        )}
    </ImageCropper.Context>
</ImageCropper>`;

// What the cropper says as the selection moves and the picture is zoomed, kept by whoever is
// drawing it and read out beneath the picture. It is a component of its own, since what was said
// has to be kept somewhere for the readout to show it
const EventsPreview = () => {
    const [crop, setCrop] = React.useState({ x: 0, y: 0, width: 0, height: 0 });
    const [zoom, setZoom] = React.useState(1);

    return (
        <ImageCropperComponent
            onCropChange={setCrop}
            onZoomChange={setZoom}
            className={classes.frame}
        >
            <ImageCropperComponent.Viewport>
                <ImageCropperComponent.Image src={source} />
                <ImageCropperComponent.Selection />
            </ImageCropperComponent.Viewport>
            <Stack direction="horizontal" gap="normal" wrap="wrap">
                <Text size="small">Zoom {zoom.toFixed(2)}x</Text>
                <Text size="small">
                    At {Math.round(crop.x)}, {Math.round(crop.y)}
                </Text>
                <Text size="small">
                    Size {Math.round(crop.width)} by {Math.round(crop.height)}
                </Text>
            </Stack>
        </ImageCropperComponent>
    );
};

const eventsSetup = `${sourceSetup}

const [crop, setCrop] = React.useState({ x: 0, y: 0, width: 0, height: 0 });
const [zoom, setZoom] = React.useState(1);`;

const eventsCode = `<ImageCropper onCropChange={setCrop} onZoomChange={setZoom}>
    <ImageCropper.Viewport>
        <ImageCropper.Image src={source} />
        <ImageCropper.Selection />
    </ImageCropper.Viewport>
    <Stack direction="horizontal" gap="normal" wrap="wrap">
        <Text size="small">Zoom {zoom.toFixed(2)}x</Text>
        <Text size="small">
            At {Math.round(crop.x)}, {Math.round(crop.y)}
        </Text>
        <Text size="small">
            Size {Math.round(crop.width)} by {Math.round(crop.height)}
        </Text>
    </Stack>
</ImageCropper>`;

// The cropper drawn from a hook the caller is holding, so that the buttons above it can stand
// outside it. It is a component of its own, since the hook has to be called somewhere for what it
// hands back to be drawn from
const HookPreview = () => {
    const imageCropper = useImageCropper();

    return (
        <Stack gap="condensed" align="start" className={classes.frame}>
            <ButtonGroup role="toolbar" aria-label="Picture">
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
            </ButtonGroup>
            <ImageCropperComponent.RootProvider value={imageCropper}>
                <ImageCropperComponent.Viewport>
                    <ImageCropperComponent.Image src={source} />
                    <ImageCropperComponent.Selection />
                </ImageCropperComponent.Viewport>
            </ImageCropperComponent.RootProvider>
        </Stack>
    );
};

// What the hook hands back is what the parts are drawn from, so it is called here rather than
// inside the cropper
const hookSetup = `${sourceSetup}

const imageCropper = useImageCropper();`;

const hookCode = `<Stack gap="condensed" align="start">
    <ButtonGroup role="toolbar" aria-label="Picture">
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
    </ButtonGroup>
    <ImageCropper.RootProvider value={imageCropper}>
        <ImageCropper.Viewport>
            <ImageCropper.Image src={source} />
            <ImageCropper.Selection />
        </ImageCropper.Viewport>
    </ImageCropper.RootProvider>
</Stack>`;

// The crop cut out of the picture and drawn into an avatar, which is what a round selection is
// usually cutting it out for. It is a component of its own, since the hook has to be called
// somewhere for the crop to be cut out of it, and what was cut out has to be kept somewhere for the
// avatar to draw it.
//
// The picture is fetched from another origin, so it is fetched asking that origin's leave, without
// which the browser would let it be drawn but not read back
const CropPreview = () => {
    const imageCropper = useImageCropper({ cropShape: "circle" });
    const [cropped, setCropped] = React.useState<string | null>(null);

    const crop = async () => {
        const image = await imageCropper.getCroppedImage({ output: "dataUrl" });

        setCropped(typeof image === "string" ? image : null);
    };

    return (
        <Stack gap="condensed" align="start" className={classes.frame}>
            <ImageCropperComponent.RootProvider value={imageCropper}>
                <ImageCropperComponent.Viewport>
                    <ImageCropperComponent.Image src={source} crossOrigin="anonymous" />
                    <ImageCropperComponent.Selection />
                </ImageCropperComponent.Viewport>
            </ImageCropperComponent.RootProvider>
            <Stack direction="horizontal" gap="normal" align="center">
                <Button variant="primary" leadingVisual={CropRegular} onClick={crop}>
                    Crop
                </Button>
                {cropped ? (
                    <Avatar size={64}>
                        <Avatar.Image src={cropped} alt="The cropped picture" />
                    </Avatar>
                ) : null}
            </Stack>
        </Stack>
    );
};

// The hook the crop is cut out through, what was cut out, and the handler the button cuts it out
// with
const cropSetup = `${sourceSetup}

const imageCropper = useImageCropper({ cropShape: "circle" });
const [cropped, setCropped] = React.useState<string | null>(null);

const crop = async () => {
    const image = await imageCropper.getCroppedImage({ output: "dataUrl" });

    setCropped(typeof image === "string" ? image : null);
};`;

const cropCode = `<Stack gap="condensed" align="start">
    <ImageCropper.RootProvider value={imageCropper}>
        <ImageCropper.Viewport>
            <ImageCropper.Image src={source} crossOrigin="anonymous" />
            <ImageCropper.Selection />
        </ImageCropper.Viewport>
    </ImageCropper.RootProvider>
    <Stack direction="horizontal" gap="normal" align="center">
        <Button variant="primary" leadingVisual={CropRegular} onClick={crop}>
            Crop
        </Button>
        {cropped ? (
            <Avatar size={64}>
                <Avatar.Image src={cropped} alt="The cropped picture" />
            </Avatar>
        ) : null}
    </Stack>
</Stack>`;

// The cropper as it is reached for, drawn and written out one above the other. The plainest one
// comes first, then what the selection is held to and drawn with, then the picture beneath it and
// who keeps its zoom, turn and mirroring, then the ways a caller reaches the cropper from inside it
// and from outside, and last cutting the crop out, which is what the rest of them are for
const examples: ComponentExample[] = [
    {
        name: "Default",
        description:
            "The cropper written out in its plainest: the viewport the picture is shown in, the picture, and the selection laid over it, which draws its own handles and grid. The selection is dragged by a pointer, or moved with the arrow keys once it has focus, and resized by its handles or with Alt and the arrow keys. A handle dragged with Shift held keeps the selection to its shape, and with Alt held resizes it about its middle. The picture is zoomed by the wheel, by a pinch or with plus and minus, and once it is zoomed in it is panned by dragging it anywhere outside the selection.",
        setup: sourceSetup,
        preview: defaultPreview,
        code: defaultCode,
    },
    {
        name: "Held to a ratio",
        description:
            "A selection held to a width over its height, which it keeps to however it is resized. A new ratio reshapes the selection about its middle rather than drawing it again, and Free lets it be drawn to any shape.",
        setup: aspectRatioSetup,
        preview: <AspectRatioPreview />,
        code: aspectRatioCode,
    },
    {
        name: "Cut round",
        description:
            "A selection drawn as a circle, for a picture that is shown round: an avatar, say. It is held to a square, and what is cut out is the square, which is drawn round wherever it is shown.",
        setup: sourceSetup,
        preview: circlePreview,
        code: circleCode,
    },
    {
        name: "Starting where it is told",
        description:
            "Where the selection starts out, in the viewport's pixels from its top-left corner, in place of the middle of the picture. It is held within the viewport and to whatever size and ratio the cropper is told to keep, so one that would not fit is moved or shrunk until it does.",
        setup: sourceSetup,
        preview: initialCropPreview,
        code: initialCropCode,
    },
    {
        name: "Held between sizes",
        description:
            "The smallest and the largest the selection can be made, in the viewport's pixels: here no smaller than 80 by 80 and no larger than 200 by 200. A handle dragged past either stops there, and a selection that starts out larger is shrunk to fit.",
        setup: sourceSetup,
        preview: minMaxSizePreview,
        code: minMaxSizeCode,
    },
    {
        name: "Drawn part by part",
        description:
            "A selection given children draws those in place of the handles and the grid it draws for itself, which is how it is given only some of them, or how each is styled on its own. Here it is resized by its corners alone. IMAGE_CROPPER_HANDLES lists all eight, for a selection drawing every one.",
        setup: sourceSetup,
        preview: partsPreview,
        code: partsCode,
    },
    {
        name: "Held still",
        description:
            "The selection stays where it is drawn and the picture is moved beneath it instead, the way a profile picture is framed: dragged, wheeled, pinched, or panned with the arrow keys once the selection has focus. There is nothing to resize, so no handles are drawn.",
        setup: sourceSetup,
        preview: fixedPreview,
        code: fixedCode,
    },
    {
        name: "Zoomed within limits",
        description:
            "How far the picture can be zoomed, and how far each turn of the wheel or press of plus or minus takes it: here to twice its size at most, a quarter at a time. It goes no further out than filling the viewport, unless minZoom says otherwise.",
        setup: sourceSetup,
        preview: zoomLimitsPreview,
        code: zoomLimitsCode,
    },
    {
        name: "Where the caller keeps the zoom",
        description:
            "The zoom held by whoever is drawing the cropper rather than by the cropper, so a slider beside the picture follows the wheel and a pinch as well as zooming the picture itself. A zoom handed in from outside is zoomed to about the middle of the selection, as a button would.",
        setup: controlledZoomSetup,
        preview: <ControlledZoomPreview />,
        code: controlledZoomCode,
    },
    {
        name: "Where the caller keeps the turn",
        description:
            "The turn held by whoever is drawing the cropper, here from buttons turning the picture a quarter at a time and a slider taking it the whole way round. The selection stays where it is as the picture turns beneath it, and what is cut out is turned with it.",
        setup: rotationSetup,
        preview: <RotationPreview />,
        code: rotationCode,
    },
    {
        name: "Where the caller keeps the mirroring",
        description:
            "Which ways the picture is mirrored, held by whoever is drawing the cropper, from a toggle for each way, which a screen reader is told is pressed while the picture is mirrored that way. What is cut out is mirrored with it.",
        setup: flipSetup,
        preview: <FlipPreview />,
        code: flipCode,
    },
    {
        name: "Read from inside",
        description:
            "Buttons and a readout standing among the parts, handed the cropper as it stands by its context part, so a cropper built from props alone can still be zoomed by buttons of its own. The readout follows the wheel and a pinch as well as the buttons.",
        setup: sourceSetup,
        preview: contextPreview,
        code: contextCode,
    },
    {
        name: "Taken back to how it started",
        description:
            "The zoom, the turn, the mirroring and the pan taken back to how they started, and the selection drawn afresh where it started out.",
        setup: sourceSetup,
        preview: resetPreview,
        code: resetCode,
    },
    {
        name: "Listening for changes",
        description:
            "What the cropper says as the selection moves and the picture is zoomed, kept by whoever is drawing it and read out beneath the picture. The selection is reported throughout a drag rather than only at the end of one, so whatever follows it keeps up.",
        setup: eventsSetup,
        preview: <EventsPreview />,
        code: eventsCode,
    },
    {
        name: "Changed from somewhere else",
        description:
            "The cropper drawn from the state the useImageCropper hook hands back, through the root provider, so the buttons that zoom and turn the picture can stand anywhere on the page rather than among its parts.",
        setup: hookSetup,
        preview: <HookPreview />,
        code: hookCode,
    },
    {
        name: "Cut out",
        description:
            "The crop cut out of the picture at the picture's own resolution, turned and mirrored the way it is shown, and drawn into an avatar, which rounds it. A picture from another origin has to be fetched with crossOrigin for the browser to let it be read back, which is why the image is told to here. A Blob comes back unless a data URL is asked for, and getCropData says where the crop lies on the picture instead, for a server cutting it out of the full-sized original.",
        setup: cropSetup,
        preview: <CropPreview />,
        code: cropCode,
    },
];

// The edges and corners a handle can take hold of, named after the compass point each stands at
const position = '"n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "nw"';

// What every part that draws an element takes to be styled from outside. It is the same prop
// saying the same thing wherever it stands, so it is named once rather than written out under each
// of them
const styling = {
    name: "className",
    type: "string",
    description: "Class name for custom styling",
};

// Every prop the cropper and its parts take, under the part that takes it.
//
// The cropper comes first, since the selection and the picture beneath it are settled there and
// the parts read them. Within it, the selection comes first: where it starts, what it says as it
// moves, and what it is held to. The picture follows, with how far it is zoomed, turned and
// mirrored and what it says as each changes, then how far the keyboard moves either of them, and
// last how the cropper is named and what it says. The parts follow in the order they are written
// in, which is the order they are read in
const groups: ComponentPropGroup[] = [
    {
        name: "ImageCropper",
        props: [
            {
                name: "initialCrop",
                type: "ImageCropperRect",
                description:
                    "Where the selection starts out, in the viewport's pixels from its top-left corner, held within the viewport and to what the cropper allows. Left out, it is drawn in the middle of the viewport, taking up most of it",
            },
            {
                name: "onCropChange",
                type: "(crop: ImageCropperRect) => void",
                description:
                    "Called with the selection whenever it moves or changes size, throughout a drag as well as at the end of one",
            },
            {
                name: "aspectRatio",
                type: "number",
                description:
                    "Holds the selection to this width over its height: 16 / 9, say. A new ratio reshapes the selection about its middle. Left out, it can be drawn to any shape, and a handle dragged with Shift held keeps it to the shape it has",
            },
            {
                name: "cropShape",
                type: '"rectangle" | "circle"',
                default: '"rectangle"',
                options: ["rectangle", "circle"],
                description:
                    "How the selection is drawn. A circle is held to a square, and what is cut out is the square either way, for a picture drawn round wherever it is shown",
            },
            {
                name: "fixedCropArea",
                type: "boolean",
                default: "false",
                description:
                    "Holds the selection still and has the picture moved about beneath it instead, the way a profile picture is framed. No handles are drawn, there being nothing to resize",
            },
            {
                name: "minWidth",
                type: "number",
                default: "40",
                description: "The narrowest the selection can be made, in the viewport's pixels",
            },
            {
                name: "minHeight",
                type: "number",
                default: "40",
                description: "The shortest the selection can be made, in the viewport's pixels",
            },
            {
                name: "maxWidth",
                type: "number",
                default: "Infinity",
                description:
                    "The widest the selection can be made. It goes no wider than the viewport whatever this says",
            },
            {
                name: "maxHeight",
                type: "number",
                default: "Infinity",
                description:
                    "The tallest the selection can be made. It goes no taller than the viewport whatever this says",
            },
            {
                name: "zoom",
                type: "number",
                description:
                    "How far the picture is zoomed, where the caller keeps hold of it. The cropper zooms to it from wherever it stands, about the middle of the selection",
            },
            {
                name: "defaultZoom",
                type: "number",
                default: "1",
                description:
                    "How far the picture starts out zoomed, where the cropper keeps hold of it itself",
            },
            {
                name: "onZoomChange",
                type: "(zoom: number) => void",
                description:
                    "Called with the zoom whenever it changes: by the wheel, a pinch, the keyboard, or a call through the hook",
            },
            {
                name: "minZoom",
                type: "number",
                default: "1",
                description:
                    "The least the picture can be zoomed. At 1 it is as large as the viewport",
            },
            {
                name: "maxZoom",
                type: "number",
                default: "5",
                description: "The most the picture can be zoomed",
            },
            {
                name: "zoomStep",
                type: "number",
                default: "0.1",
                description:
                    "How far one turn of the wheel, or one press of plus or minus, zooms the picture",
            },
            {
                name: "zoomSensitivity",
                type: "number",
                default: "2",
                description:
                    "How hard a pinch zooms the picture, as a power of how far the fingers moved. 0 follows the fingers exactly",
            },
            {
                name: "rotation",
                type: "number",
                description:
                    "How far the picture is turned, in degrees clockwise, where the caller keeps hold of it",
            },
            {
                name: "defaultRotation",
                type: "number",
                default: "0",
                description:
                    "How far the picture starts out turned, where the cropper keeps hold of it itself",
            },
            {
                name: "onRotationChange",
                type: "(rotation: number) => void",
                description:
                    "Called with the turn whenever it changes, brought round to between 0 and 360",
            },
            {
                name: "flip",
                type: "ImageCropperFlip",
                description:
                    "Which ways the picture is mirrored, where the caller keeps hold of it: horizontal turns it left to right, and vertical top to bottom",
            },
            {
                name: "defaultFlip",
                type: "ImageCropperFlip",
                default: "{ horizontal: false, vertical: false }",
                description:
                    "Which ways the picture starts out mirrored, where the cropper keeps hold of it itself",
            },
            {
                name: "onFlipChange",
                type: "(flip: ImageCropperFlip) => void",
                description: "Called with which ways the picture is mirrored whenever it changes",
            },
            {
                name: "nudgeStep",
                type: "number",
                default: "1",
                description:
                    "How far an arrow key moves the selection, or pans the picture beneath one held still, in pixels",
            },
            {
                name: "nudgeStepShift",
                type: "number",
                default: "10",
                description: "How far an arrow key moves it with Shift held",
            },
            {
                name: "nudgeStepCtrl",
                type: "number",
                default: "50",
                description: "How far an arrow key moves it with Control, or Command, held",
            },
            {
                name: "id",
                type: "string",
                description:
                    "Names the cropper, and with it the parts, which are named from it. One is made where the caller does not give one",
            },
            {
                name: "ids",
                type: "ImageCropperIds",
                description:
                    "A name for any one part in place of the one worked out for it, for something outside the cropper that has to point at the part by name",
            },
            {
                name: "translations",
                type: "ImageCropperTranslations",
                description:
                    "The words the cropper writes for itself, in place of the English it uses otherwise: what it is called and how it is described to a screen reader, and what the selection says of where it stands and how it is moved",
            },
            styling,
        ],
    },
    {
        name: "ImageCropper.RootProvider",
        props: [
            {
                name: "value",
                type: "UseImageCropperReturn",
                required: true,
                description:
                    "What useImageCropper returned, which the parts are then drawn from. It takes the place of the props the cropper would otherwise work its state out from, for a picture that has to be zoomed, turned or cut out from somewhere else on the page",
            },
            styling,
        ],
    },
    {
        name: "ImageCropper.Context",
        props: [
            {
                name: "children",
                type: "(imageCropper: UseImageCropperReturn) => React.ReactNode",
                required: true,
                description:
                    "Handed the cropper as it stands, for buttons and readouts drawn among its parts: the selection, the zoom, the turn and the mirroring, and the ways of changing each",
            },
        ],
    },
    {
        name: "ImageCropper.Viewport",
        props: [styling],
    },
    {
        name: "ImageCropper.Image",
        props: [
            styling,
            {
                name: "...img props",
                type: 'React.ComponentPropsWithoutRef<"img">',
                description:
                    "It is the browser's own image underneath, so it takes what one takes: src, a width and a height that hold the room for it before it has loaded, and crossOrigin, without which a picture from another origin cannot be cut out. The cropper describes it, so alt is not taken",
            },
        ],
    },
    {
        name: "ImageCropper.Selection",
        props: [
            {
                name: "children",
                type: "React.ReactNode",
                description:
                    "What the selection draws, in place of the handles it is resized by and the grid laid over it, which a selection given no children draws for itself",
            },
            styling,
        ],
    },
    {
        name: "ImageCropper.Handle",
        props: [
            {
                name: "position",
                type: position,
                required: true,
                options: ["n", "ne", "e", "se", "s", "sw", "w", "nw"],
                description:
                    "Which edge or corner of the selection the handle takes hold of, named after the compass point it stands at. IMAGE_CROPPER_HANDLES lists all eight",
            },
            styling,
        ],
    },
    {
        name: "ImageCropper.Grid",
        props: [
            {
                name: "axis",
                type: '"horizontal" | "vertical"',
                required: true,
                options: ["horizontal", "vertical"],
                description:
                    "Which way the lines run: two across the selection, or two down it. Between them they cut it into thirds, and they are drawn only while the selection or the picture beneath it is being moved",
            },
            styling,
        ],
    },
];

// What the hook answers with, and the one that reads the cropper a part is standing in. Neither is
// a component, so neither has a table of its own
const hookGroups: ComponentPropGroup[] = [
    {
        name: "useImageCropper",
        props: [
            {
                name: "…",
                type: "UseImageCropperProps",
                description:
                    "Everything the cropper itself takes but for what draws it: the selection and what it is held to, the zoom, the turn and the mirroring, and what each says as it changes",
            },
            {
                name: "crop",
                type: "ImageCropperRect",
                description: "The selection, in the viewport's pixels from its top-left corner",
            },
            {
                name: "zoom",
                type: "number",
                description: "How far the picture is zoomed",
            },
            {
                name: "rotation",
                type: "number",
                description: "How far the picture is turned, in degrees clockwise",
            },
            {
                name: "flip",
                type: "ImageCropperFlip",
                description: "Which ways the picture is mirrored",
            },
            {
                name: "offset",
                type: "ImageCropperPoint",
                description: "How far the picture has been panned from the middle of the viewport",
            },
            {
                name: "naturalSize",
                type: "ImageCropperSize",
                description:
                    "How large the picture itself is, which is nothing until it has loaded",
            },
            {
                name: "ready",
                type: "boolean",
                description:
                    "Whether the picture has loaded, which is when there is something to cut out",
            },
            {
                name: "dragging",
                type: "boolean",
                description: "Whether the selection is being moved or resized by a pointer",
            },
            {
                name: "panning",
                type: "boolean",
                description: "Whether the picture is being panned by a pointer",
            },
            {
                name: "pinching",
                type: "boolean",
                description: "Whether the picture is being zoomed by two fingers",
            },
            {
                name: "setZoom",
                type: "(zoom: number) => void",
                description:
                    "Zooms to the level given, held within the least and the most allowed, about the middle of the selection",
            },
            {
                name: "zoomBy",
                type: "(delta: number) => void",
                description: "Zooms by the amount given: 0.1 in, or -0.1 out, say",
            },
            {
                name: "setRotation",
                type: "(rotation: number) => void",
                description:
                    "Turns the picture to the angle given. One outside 0 to 360 is brought round into it",
            },
            {
                name: "rotateBy",
                type: "(degrees: number) => void",
                description:
                    "Turns the picture by the degrees given, clockwise where they are above 0",
            },
            {
                name: "setFlip",
                type: "(flip: Partial<ImageCropperFlip>) => void",
                description:
                    "Mirrors the picture either way, or both. A way left out is left as it is",
            },
            {
                name: "flipHorizontally",
                type: "(value?: boolean) => void",
                description:
                    "Mirrors the picture left to right, or back again where no value is given",
            },
            {
                name: "flipVertically",
                type: "(value?: boolean) => void",
                description:
                    "Mirrors the picture top to bottom, or back again where no value is given",
            },
            {
                name: "setCrop",
                type: "(crop: ImageCropperRect) => void",
                description:
                    "Moves and sizes the selection to the rect given, held within what the cropper allows the way initialCrop is. A selection held still is not moved, and nothing is done before the viewport has been laid out",
            },
            {
                name: "resize",
                type: "(position: ImageCropperHandlePosition, delta: number) => void",
                description:
                    "Pulls the handle given outwards by that many pixels, or inwards where they are below 0",
            },
            {
                name: "reset",
                type: "() => void",
                description:
                    "Takes the zoom, the turn, the mirroring and the pan back to how they started, and draws the selection afresh where it started out",
            },
            {
                name: "getCroppedImage",
                type: "(options?: ImageCropperCroppedImageOptions) => Promise<Blob | string | null>",
                description:
                    "Cuts the crop out of the picture at the picture's own resolution, turned and mirrored the way it is shown, as a Blob unless output asks for a data URL. type and quality say how it is written, and maxSize scales it down to fit. Nothing comes back before the picture has loaded, or for one from another origin fetched without crossOrigin",
            },
            {
                name: "getCropData",
                type: "() => ImageCropperCropData",
                description:
                    "Where the crop lies on the picture itself, in the picture's own pixels, along with how large it comes out and how it was turned and mirrored, for a picture cut out somewhere else: on a server holding the full-sized original, say",
            },
        ],
    },
    {
        name: "useImageCropperContext",
        props: [
            {
                name: "…",
                type: "UseImageCropperReturn | undefined",
                description:
                    "The cropper a component of the caller's own is standing in, read rather than handed down, which is what ImageCropper.Context hands its children. It is undefined outside a cropper",
            },
        ],
    },
];

// The page stands on its own rather than being handed a name and answering for whichever component
// was asked for, so what the cropper is is said on the page itself, beside the examples it is
// reached for in and the props it takes.
//
// The examples come before the tables, since a reader arrives wanting to use the component and only
// then wanting to know everything it will take
const ImageCropper = () => (
    <Stack gap="spacious" paddingBlock="spacious">
        <Stack gap="normal" className={classes.prose}>
            <Heading as="h1" size="large">
                ImageCropper
            </Heading>
            <Text as="p" size="large">
                A picture with a selection laid over it, for cutting part of the picture out: an
                avatar out of a photograph, say. The selection is dragged, resized by its handles
                and moved from the keyboard, and can be held to a ratio, drawn round, or held still
                while the picture is moved beneath it. The picture is zoomed by the wheel, by a
                pinch or from the keyboard, panned once it is zoomed in, and turned and mirrored by
                controls of the caller&apos;s own.
            </Text>
            <Text as="p" size="large">
                Once the selection is settled, the crop is cut out of the picture at the
                picture&apos;s own resolution, turned and mirrored the way it is shown, or read back
                onto the picture for a server to cut out of the original. A caller who wants to
                zoom, turn or cut out the picture from somewhere else on the page works from the
                same state through the useImageCropper hook.
            </Text>
        </Stack>
        <ComponentExamples component="ImageCropper" examples={examples} />
        <ComponentProps groups={[...groups, ...hookGroups]} />
    </Stack>
);

export default ImageCropper;
