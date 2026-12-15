import * as React from "react";
import { classNames } from "../../lib/classnames";
import { fixedForwardRef } from "../../utilities/polymorphic";
import { getStateAttributes, ImageCropperContext } from "./ImageCropperContext";
import type { ImageCropperHandleProps } from "./ImageCropper.types";

const classes = {
    root: "image-cropper-handle",
};

// One of the handles the selection is resized by, standing at the edge or corner it takes hold of
// and drawing its own mark there. It is laid out against the selection, so it is written inside
// it.
//
// A handle answers a pointer alone and is hidden from a screen reader, since the selection is
// resized from the keyboard by the selection itself. A selection that cannot be resized draws none
function ImageCropperHandle(
    props: ImageCropperHandleProps,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ref: React.ForwardedRef<any>,
) {
    const { position, className, onPointerDown, ...rest } = props;
    const imageCropper = React.useContext(ImageCropperContext);

    if (!imageCropper) {
        return null;
    }

    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        onPointerDown?.(event);

        // A caller that has answered the press itself is left to it
        if (!event.defaultPrevented) {
            imageCropper.handleHandlePointerDown(event, position);
        }
    };

    return (
        <div
            ref={ref}
            id={imageCropper.ids.handle(position)}
            aria-hidden="true"
            className={classNames(classes.root, className)}
            onPointerDown={handlePointerDown}
            data-component="ImageCropper.Handle"
            data-position={position}
            {...getStateAttributes(imageCropper)}
            {...rest}
        />
    );
}

ImageCropperHandle.displayName = "ImageCropper.Handle";

export default fixedForwardRef(ImageCropperHandle);
