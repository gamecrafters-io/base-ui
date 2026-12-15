import * as React from "react";
import { classNames } from "../../lib/classnames";
import { fixedForwardRef } from "../../utilities/polymorphic";
import { getStateAttributes, ImageCropperContext } from "./ImageCropperContext";
import { IMAGE_CROPPER_HANDLES, isVisibleSize, roundRect } from "./imageCropperCrop";
import ImageCropperGrid from "./ImageCropperGrid";
import ImageCropperHandle from "./ImageCropperHandle";
import type { ImageCropperSelectionProps } from "./ImageCropper.types";

const classes = {
    root: "image-cropper-selection",
};

// The part of the image that will be kept, drawn over it with everything else shaded out. It is
// dragged about the image by a pointer, and is not drawn until the viewport has been laid out,
// since until then there is nothing to say where it stands.
//
// To a screen reader it is a slider that moves both ways, read out as where it stands and how
// large it is. Once it has focus the arrow keys move it, Alt and the arrows resize it from its
// top-left corner, and plus and minus zoom the image beneath it. Shift moves it further at a time,
// and Control or Command further still. A fixed selection stands still, and the arrows pan the
// image beneath it instead.
//
// Given no children it draws the handles it is resized by and the grids laid over it, leaving the
// handles off a selection that cannot be resized
function ImageCropperSelection(
    props: ImageCropperSelectionProps,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ref: React.ForwardedRef<any>,
) {
    const { className, children, onPointerDown, onKeyDown, ...rest } = props;
    const imageCropper = React.useContext(ImageCropperContext);

    if (!imageCropper) {
        return null;
    }

    const { cropShape, translations, viewportRect } = imageCropper;
    const crop = roundRect(imageCropper.crop);

    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        onPointerDown?.(event);

        // A caller that has answered the press itself is left to it
        if (!event.defaultPrevented) {
            imageCropper.handleSelectionPointerDown(event);
        }
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event);

        if (!event.defaultPrevented) {
            imageCropper.handleSelectionKeyDown(event);
        }
    };

    return (
        <div
            ref={ref}
            id={imageCropper.ids.selection}
            role="slider"
            tabIndex={0}
            aria-label={translations.selectionLabel(cropShape)}
            aria-roledescription={translations.selectionRoleDescription}
            // The slider's value is how far it stands from the left edge, which runs as far as the
            // selection can be moved before it meets the right
            aria-valuemin={0}
            aria-valuemax={
                isVisibleSize(viewportRect)
                    ? Math.max(0, Math.round(viewportRect.width - imageCropper.crop.width))
                    : Math.max(crop.x, 0)
            }
            aria-valuenow={crop.x}
            aria-valuetext={translations.selectionValueText({ shape: cropShape, ...crop })}
            aria-description={translations.selectionInstructions}
            className={classNames(classes.root, className)}
            onPointerDown={handlePointerDown}
            onKeyDown={handleKeyDown}
            data-component="ImageCropper.Selection"
            {...getStateAttributes(imageCropper)}
            {...rest}
        >
            {children ?? (
                <>
                    {!imageCropper.fixedCropArea &&
                        IMAGE_CROPPER_HANDLES.map((position) => (
                            <ImageCropperHandle key={position} position={position} />
                        ))}
                    <ImageCropperGrid axis="horizontal" />
                    <ImageCropperGrid axis="vertical" />
                </>
            )}
        </div>
    );
}

ImageCropperSelection.displayName = "ImageCropper.Selection";

export default fixedForwardRef(ImageCropperSelection);
