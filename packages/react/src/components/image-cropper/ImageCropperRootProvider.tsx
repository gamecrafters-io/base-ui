import * as React from "react";
import { classNames } from "../../lib/classnames";
import { fixedForwardRef } from "../../utilities/polymorphic";
import { getStateAttributes, ImageCropperContext } from "./ImageCropperContext";
import { roundRect } from "./imageCropperCrop";
import { getImageTransform, toCssMatrix } from "./imageCropperTransform";
import type { ImageCropperRootProviderProps } from "./ImageCropper.types";

const classes = {
    root: "image-cropper",
};

// The cropper drawn from state a hook of the caller's own is holding, for an image zoomed or
// turned from controls elsewhere on the page, or whose crop is cut out once the reader is done.
// The cropper itself is drawn through this, so the two are drawn alike.
//
// The root names the cropper to a screen reader and describes it: how far the image is zoomed and
// turned, and where the selection stands on it. It is not a live region, since it holds whatever
// the caller stands inside it, readouts and buttons, which would then be read out at every change.
// The selection says where it stands itself as it is moved.
//
// Where the selection stands and how the image is drawn are carried in custom properties rather
// than written onto the parts, so that every part, and anything of the caller's own standing
// among them, can be laid out from the stylesheet. The image is drawn through the very transform
// the crop is cut out with, so what is seen and what comes out cannot drift apart
function ImageCropperRootProvider(
    props: ImageCropperRootProviderProps,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ref: React.ForwardedRef<any>,
) {
    const { className, style, value: api, children, ...rest } = props;

    const description = api.ready
        ? api.translations.previewDescription({
              crop: roundRect(api.crop),
              zoom: Number.isFinite(api.zoom) ? api.zoom : null,
              rotation: Number.isFinite(api.rotation) ? api.rotation : null,
          })
        : api.translations.previewLoading;

    const transform = getImageTransform({
        zoom: api.zoom,
        offset: api.offset,
        rotation: api.rotation,
        flip: api.flip,
    });

    return (
        <ImageCropperContext.Provider value={api}>
            <div
                ref={ref}
                id={api.ids.root}
                role="group"
                aria-roledescription={api.translations.rootRoleDescription}
                aria-label={api.translations.rootLabel}
                aria-description={description}
                // Held as busy until there is a picture to describe
                aria-busy={api.ready ? undefined : true}
                className={classNames(classes.root, className)}
                style={
                    {
                        ...style,
                        "--image-cropper-crop-x": `${api.crop.x}px`,
                        "--image-cropper-crop-y": `${api.crop.y}px`,
                        "--image-cropper-crop-width": `${api.crop.width}px`,
                        "--image-cropper-crop-height": `${api.crop.height}px`,
                        "--image-cropper-zoom": `${api.zoom}`,
                        "--image-cropper-rotation": `${api.rotation}deg`,
                        "--image-cropper-offset-x": `${api.offset.x}px`,
                        "--image-cropper-offset-y": `${api.offset.y}px`,
                        "--image-cropper-transform": toCssMatrix(transform),
                    } as React.CSSProperties
                }
                data-component="ImageCropper"
                {...getStateAttributes(api)}
                {...rest}
            >
                {children}
            </div>
        </ImageCropperContext.Provider>
    );
}

ImageCropperRootProvider.displayName = "ImageCropper.RootProvider";

export default fixedForwardRef(ImageCropperRootProvider);
