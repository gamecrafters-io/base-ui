import * as React from "react";
import { useMergedRefs } from "../../hooks/useMergedRefs";
import { classNames } from "../../lib/classnames";
import { fixedForwardRef } from "../../utilities/polymorphic";
import { getStateAttributes, ImageCropperContext } from "./ImageCropperContext";
import type { ImageCropperViewportProps } from "./ImageCropper.types";

const classes = {
    root: "image-cropper-viewport",
};

// The window the image is seen through and the selection is drawn in. Whatever the image is
// zoomed or panned out past is cut off at its edges, and the selection is held inside them.
//
// It is what everything is measured against, so the element is handed back to the cropper
// alongside whatever ref the caller asked for, and it is where the wheel and a pinch are listened
// for. A press anywhere in it outside the selection takes hold of the image and pans it
function ImageCropperViewport(
    props: ImageCropperViewportProps,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ref: React.ForwardedRef<any>,
) {
    const { className, onPointerDown, ...rest } = props;
    const imageCropper = React.useContext(ImageCropperContext);

    const mergedRef = useMergedRefs(ref, imageCropper?.viewportRef);

    if (!imageCropper) {
        return null;
    }

    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        onPointerDown?.(event);

        // A caller that has answered the press itself is left to it
        if (!event.defaultPrevented) {
            imageCropper.handleViewportPointerDown(event);
        }
    };

    return (
        <div
            ref={mergedRef}
            id={imageCropper.ids.viewport}
            className={classNames(classes.root, className)}
            onPointerDown={handlePointerDown}
            data-component="ImageCropper.Viewport"
            {...getStateAttributes(imageCropper)}
            {...rest}
        />
    );
}

ImageCropperViewport.displayName = "ImageCropper.Viewport";

export default fixedForwardRef(ImageCropperViewport);
