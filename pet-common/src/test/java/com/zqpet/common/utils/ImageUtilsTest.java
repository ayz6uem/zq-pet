package com.zqpet.common.utils;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("图片压缩工具测试")
class ImageUtilsTest {

    @Test
    @DisplayName("测试图片压缩 - 小图片不压缩")
    void testCompressImage_SmallImage_NoCompression() throws IOException {
        BufferedImage smallImage = createTestImage(100, 100);
        byte[] smallImageBytes = imageToBytes(smallImage, "jpg");

        System.out.println("原始图片大小: " + smallImageBytes.length + " bytes");

        byte[] compressedBytes = ImageUtils.compressImage(smallImageBytes);

        System.out.println("压缩后图片大小: " + compressedBytes.length + " bytes");

        assertNotNull(compressedBytes);
        assertEquals(smallImageBytes.length, compressedBytes.length);
    }

    @Test
    @DisplayName("测试图片压缩 - 大图片需要压缩宽度")
    void testCompressImage_LargeWidth_NeedsCompression() throws IOException {
        BufferedImage largeImage = createTestImage(2000, 800);
        byte[] largeImageBytes = imageToBytes(largeImage, "jpg");

        System.out.println("原始图片大小: " + largeImageBytes.length + " bytes");
        System.out.println("原始图片尺寸: 2000x800");

        byte[] compressedBytes = ImageUtils.compressImage(largeImageBytes);

        System.out.println("压缩后图片大小: " + compressedBytes.length + " bytes");

        assertNotNull(compressedBytes);
        assertTrue(compressedBytes.length <= largeImageBytes.length);

        BufferedImage compressedImage = ImageIO.read(new ByteArrayInputStream(compressedBytes));
        System.out.println("压缩后图片尺寸: " + compressedImage.getWidth() + "x" + compressedImage.getHeight());

        assertTrue(compressedImage.getWidth() <= 1200,
                "压缩后的图片宽度应该不超过 1200px");
    }

    @Test
    @DisplayName("测试图片压缩 - 大图片需要压缩高度")
    void testCompressImage_LargeHeight_NeedsCompression() throws IOException {
        BufferedImage largeImage = createTestImage(800, 2000);
        byte[] largeImageBytes = imageToBytes(largeImage, "jpg");

        System.out.println("原始图片大小: " + largeImageBytes.length + " bytes");
        System.out.println("原始图片尺寸: 800x2000");

        byte[] compressedBytes = ImageUtils.compressImage(largeImageBytes);

        System.out.println("压缩后图片大小: " + compressedBytes.length + " bytes");

        assertNotNull(compressedBytes);

        BufferedImage compressedImage = ImageIO.read(new ByteArrayInputStream(compressedBytes));
        System.out.println("压缩后图片尺寸: " + compressedImage.getWidth() + "x" + compressedImage.getHeight());

        assertTrue(compressedImage.getHeight() <= 1200,
                "压缩后的图片高度应该不超过 1200px");
    }

    @Test
    @DisplayName("测试图片压缩 - 宽高都超过限制")
    void testCompressImage_BothDimensionsTooLarge() throws IOException {
        BufferedImage largeImage = createTestImage(2000, 2000);
        byte[] largeImageBytes = imageToBytes(largeImage, "jpg");

        System.out.println("原始图片大小: " + largeImageBytes.length + " bytes");
        System.out.println("原始图片尺寸: 2000x2000");

        byte[] compressedBytes = ImageUtils.compressImage(largeImageBytes);

        System.out.println("压缩后图片大小: " + compressedBytes.length + " bytes");

        assertNotNull(compressedBytes);

        BufferedImage compressedImage = ImageIO.read(new ByteArrayInputStream(compressedBytes));
        System.out.println("压缩后图片尺寸: " + compressedImage.getWidth() + "x" + compressedImage.getHeight());

        assertTrue(compressedImage.getWidth() <= 1200,
                "压缩后的图片宽度应该不超过 1200px");
        assertTrue(compressedImage.getHeight() <= 1200,
                "压缩后的图片高度应该不超过 1200px");
    }

    @Test
    @DisplayName("测试图片压缩 - 保持宽高比")
    void testCompressImage_MaintainAspectRatio() throws IOException {
        int originalWidth = 1600;
        int originalHeight = 900;
        double aspectRatio = (double) originalWidth / originalHeight;

        BufferedImage image = createTestImage(originalWidth, originalHeight);
        byte[] imageBytes = imageToBytes(image, "jpg");

        System.out.println("原始图片尺寸: " + originalWidth + "x" + originalHeight);
        System.out.println("原始宽高比: " + aspectRatio);

        byte[] compressedBytes = ImageUtils.compressImage(imageBytes);

        BufferedImage compressedImage = ImageIO.read(new ByteArrayInputStream(compressedBytes));
        double compressedAspectRatio = (double) compressedImage.getWidth() / compressedImage.getHeight();

        System.out.println("压缩后图片尺寸: " + compressedImage.getWidth() + "x" + compressedImage.getHeight());
        System.out.println("压缩后宽高比: " + compressedAspectRatio);

        assertEquals(aspectRatio, compressedAspectRatio, 0.01,
                "压缩后的图片应该保持原始宽高比");
    }

    @Test
    @DisplayName("测试图片压缩 - 文件大小限制 500KB")
    void testCompressImage_FileSizeLimit() throws IOException {
        BufferedImage largeImage = createComplexTestImage(3000, 3000);
        byte[] largeImageBytes = imageToBytes(largeImage, "png");

        System.out.println("原始图片大小: " + largeImageBytes.length + " bytes");
        System.out.println("原始图片大小: " + (largeImageBytes.length / 1024.0) + " KB");

        byte[] compressedBytes = ImageUtils.compressImage(largeImageBytes);

        System.out.println("压缩后图片大小: " + compressedBytes.length + " bytes");
        System.out.println("压缩后图片大小: " + (compressedBytes.length / 1024.0) + " KB");

        assertNotNull(compressedBytes);
        assertTrue(compressedBytes.length <= 524288,
                "压缩后的图片应该不超过 500KB (524288 bytes)");
    }

    @Test
    @DisplayName("测试文件类型校验 - 支持的类型")
    void testValidateFileType_SupportedTypes() {
        assertTrue(ImageUtils.isSupportedFileType("jpg"));
        assertTrue(ImageUtils.isSupportedFileType("jpeg"));
        assertTrue(ImageUtils.isSupportedFileType("png"));
        assertTrue(ImageUtils.isSupportedFileType("gif"));
        assertTrue(ImageUtils.isSupportedFileType("bmp"));
        assertTrue(ImageUtils.isSupportedFileType("webp"));
    }

    @Test
    @DisplayName("测试文件类型校验 - 不支持的类型")
    void testValidateFileType_UnsupportedTypes() {
        assertFalse(ImageUtils.isSupportedFileType("pdf"));
        assertFalse(ImageUtils.isSupportedFileType("doc"));
        assertFalse(ImageUtils.isSupportedFileType("txt"));
        assertFalse(ImageUtils.isSupportedFileType("exe"));
    }

    @Test
    @DisplayName("测试从文件名获取扩展名")
    void testGetFileExtension() {
        assertEquals("jpg", ImageUtils.getFileExtension("image.jpg"));
        assertEquals("png", ImageUtils.getFileExtension("image.png"));
        assertEquals("jpeg", ImageUtils.getFileExtension("test.image.jpeg"));
        assertEquals("gif", ImageUtils.getFileExtension("/path/to/file.gif"));
    }

    @Test
    @DisplayName("测试生成唯一文件名")
    void testGenerateUniqueFileName() {
        String fileName1 = ImageUtils.generateUniqueFileName("jpg");
        String fileName2 = ImageUtils.generateUniqueFileName("jpg");

        assertNotNull(fileName1);
        assertNotNull(fileName2);
        assertNotEquals(fileName1, fileName2);
        assertTrue(fileName1.endsWith(".jpg"));
        assertTrue(fileName2.endsWith(".jpg"));

        System.out.println("生成的文件名1: " + fileName1);
        System.out.println("生成的文件名2: " + fileName2);
    }

    @Test
    @DisplayName("测试图片压缩 - null 输入")
    void testCompressImage_NullInput() {
        byte[] result = ImageUtils.compressImage(null);
        assertNull(result);
    }

    @Test
    @DisplayName("测试图片压缩 - 空数组输入")
    void testCompressImage_EmptyInput() {
        byte[] result = ImageUtils.compressImage(new byte[0]);
        assertEquals(0, result.length);
    }

    private BufferedImage createTestImage(int width, int height) {
        BufferedImage image = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        Graphics2D g2d = image.createGraphics();
        g2d.setColor(Color.WHITE);
        g2d.fillRect(0, 0, width, height);
        g2d.setColor(Color.RED);
        g2d.drawString("Test Image", width / 2 - 50, height / 2);
        g2d.dispose();
        return image;
    }

    private BufferedImage createComplexTestImage(int width, int height) {
        BufferedImage image = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        Graphics2D g2d = image.createGraphics();

        for (int y = 0; y < height; y++) {
            float hue = (float) y / height;
            g2d.setColor(Color.getHSBColor(hue, 0.8f, 0.8f));
            g2d.drawLine(0, y, width, y);
        }

        for (int i = 0; i < 100; i++) {
            int x = (int) (Math.random() * width);
            int y = (int) (Math.random() * height);
            int size = (int) (Math.random() * 50) + 10;
            g2d.setColor(new Color(
                    (int) (Math.random() * 255),
                    (int) (Math.random() * 255),
                    (int) (Math.random() * 255)
            ));
            g2d.fillOval(x, y, size, size);
        }

        g2d.dispose();
        return image;
    }

    private byte[] imageToBytes(BufferedImage image, String format) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        ImageIO.write(image, format, baos);
        return baos.toByteArray();
    }
}
