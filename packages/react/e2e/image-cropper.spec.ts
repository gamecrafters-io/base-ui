import { expect, test } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { openStory } from "./storybook";

// The cropper measures the viewport it is laid out in and is driven by a pointer, the wheel and
// the keyboard, none of which a DOM that only stands in for a browser lays out or sends. What is
// held here is where the selection is really drawn, how far it really moves, and what really
// comes out of the canvas the crop is cut out with
test.describe("ImageCropper", () => {
    const root = (page: Page) => page.locator('[data-component="ImageCropper"]');

    const viewport = (page: Page) => page.locator('[data-component="ImageCropper.Viewport"]');

    const selection = (page: Page) => page.getByRole("slider", { name: /Crop selection area/ });

    const handle = (page: Page, position: string) =>
        page.locator(`[data-component="ImageCropper.Handle"][data-position="${position}"]`);

    // A custom property the cropper writes onto its root as it changes
    const variable = (page: Page, name: string) =>
        root(page).evaluate(
            (element, property) => (element as HTMLElement).style.getPropertyValue(property),
            `--image-cropper-${name}`,
        );

    // Where an element is drawn on the page, which is there once it has been laid out
    const box = async (locator: Locator) => {
        const rect = await locator.boundingBox();

        expect(rect).not.toBeNull();

        return rect as NonNullable<typeof rect>;
    };

    // Presses at a point and drags from it, a few steps at a time the way a hand would
    const dragFrom = async (page: Page, x: number, y: number, by: { x: number; y: number }) => {
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + by.x, y + by.y, { steps: 5 });
        await page.mouse.up();
    };

    // The selection is drawn once the picture has loaded and the viewport has been measured
    const openCropper = async (page: Page, id: string) => {
        await openStory(page, id);
        await expect(root(page)).toHaveAttribute("data-ready");
        await expect(selection(page)).toHaveAttribute("data-measured");
    };

    test("draws the selection in the middle of the viewport, taking up most of it", async ({
        page,
    }) => {
        await openCropper(page, "components-imagecropper--default");

        const frame = await box(viewport(page));
        const crop = await box(selection(page));

        expect(crop.width).toBeCloseTo(frame.width * 0.8, 0);
        expect(crop.height).toBeCloseTo(frame.height * 0.8, 0);
        expect(crop.x - frame.x).toBeCloseTo(frame.x + frame.width - (crop.x + crop.width), 0);
        expect(crop.y - frame.y).toBeCloseTo(frame.y + frame.height - (crop.y + crop.height), 0);
    });

    test("moves the selection as it is dragged, held inside the viewport", async ({ page }) => {
        await openCropper(page, "components-imagecropper--default");

        const before = await box(selection(page));

        await dragFrom(page, before.x + before.width / 2, before.y + before.height / 2, {
            x: 30,
            y: 10,
        });

        const moved = await box(selection(page));

        expect(moved.x).toBeCloseTo(before.x + 30, 0);
        expect(moved.y).toBeCloseTo(before.y + 10, 0);
        expect(moved.width).toBeCloseTo(before.width, 0);

        await dragFrom(page, moved.x + moved.width / 2, moved.y + moved.height / 2, {
            x: 400,
            y: 400,
        });

        const frame = await box(viewport(page));
        const held = await box(selection(page));

        expect(held.x + held.width).toBeCloseTo(frame.x + frame.width, 0);
        expect(held.y + held.height).toBeCloseTo(frame.y + frame.height, 0);
    });

    test("resizes the selection by the handle at its corner", async ({ page }) => {
        await openCropper(page, "components-imagecropper--default");

        const before = await box(selection(page));
        const corner = await box(handle(page, "se"));

        await dragFrom(page, corner.x + corner.width / 2, corner.y + corner.height / 2, {
            x: -60,
            y: -40,
        });

        const resized = await box(selection(page));

        expect(resized.x).toBeCloseTo(before.x, 0);
        expect(resized.y).toBeCloseTo(before.y, 0);
        expect(resized.width).toBeCloseTo(before.width - 60, 0);
        expect(resized.height).toBeCloseTo(before.height - 40, 0);
    });

    test("moves the selection with the arrow keys, and resizes it with Alt", async ({ page }) => {
        await openCropper(page, "components-imagecropper--default");

        const slider = selection(page);
        const start = Number(await slider.getAttribute("aria-valuenow"));
        const before = await box(slider);

        await slider.focus();
        await page.keyboard.press("ArrowRight");
        await page.keyboard.press("ArrowRight");
        await page.keyboard.press("Shift+ArrowRight");

        await expect(slider).toHaveAttribute("aria-valuenow", String(start + 12));

        await page.keyboard.press("Alt+ArrowDown");

        const resized = await box(slider);

        expect(resized.height).toBeCloseTo(before.height + 1, 0);
    });

    test("zooms the image with the wheel and with plus and minus", async ({ page }) => {
        await openCropper(page, "components-imagecropper--default");

        const frame = await box(viewport(page));

        await page.mouse.move(frame.x + frame.width / 2, frame.y + frame.height / 2);
        await page.mouse.wheel(0, -100);

        await expect.poll(() => variable(page, "zoom")).toBe("1.1");

        // The image is drawn through the transform the crop is cut out with
        const image = page.locator('[data-component="ImageCropper.Image"]');

        await expect
            .poll(() => image.evaluate((element) => getComputedStyle(element).transform))
            .toMatch(/^matrix\(1\.1, 0, 0, 1\.1,/);

        await selection(page).focus();
        await page.keyboard.press("-");

        await expect.poll(() => variable(page, "zoom")).toBe("1");
    });

    test("pans the image beneath a fixed selection rather than moving it", async ({ page }) => {
        await openCropper(page, "components-imagecropper-features--fixed");

        const before = await box(selection(page));
        const x = before.x + before.width / 2;
        const y = before.y + before.height / 2;

        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + 30, y, { steps: 5 });

        await expect(root(page)).toHaveAttribute("data-panning");

        await page.mouse.up();

        await expect.poll(() => variable(page, "offset-x")).toBe("30px");

        const after = await box(selection(page));

        expect(after.x).toBeCloseTo(before.x, 0);
        expect(after.width).toBeCloseTo(before.width, 0);
    });

    test("takes everything back to how it started", async ({ page }) => {
        await openCropper(page, "components-imagecropper-features--reset");

        await page.getByRole("button", { name: "Zoom in" }).click();
        await page.getByRole("button", { name: "Rotate right" }).click();
        await page.getByRole("button", { name: "Flip horizontally" }).click();

        await expect.poll(() => variable(page, "zoom")).toBe("1.25");
        await expect.poll(() => variable(page, "rotation")).toBe("90deg");

        await page.getByRole("button", { name: "Reset" }).click();

        await expect.poll(() => variable(page, "zoom")).toBe("1");
        await expect.poll(() => variable(page, "rotation")).toBe("0deg");
        await expect(page.locator('[data-component="ImageCropper.Image"]')).not.toHaveAttribute(
            "data-flip-horizontal",
        );
    });

    test("cuts the crop out of the picture at the picture's own resolution", async ({ page }) => {
        await openCropper(page, "components-imagecropper-features--crop-preview");

        const frame = await box(viewport(page));
        const crop = await box(selection(page));

        await page.getByRole("button", { name: "Crop" }).click();

        const cropped = page.getByRole("img", { name: "The cropped picture" });

        await expect(cropped).toBeVisible();

        const size = await cropped.evaluate((element) => ({
            width: (element as HTMLImageElement).naturalWidth,
            height: (element as HTMLImageElement).naturalHeight,
        }));

        // The picture is 1600 pixels across, laid out across the width of the viewport
        expect(size.width).toBe(size.height);
        expect(Math.abs(size.width - (crop.width * 1600) / frame.width)).toBeLessThanOrEqual(2);
    });
});
