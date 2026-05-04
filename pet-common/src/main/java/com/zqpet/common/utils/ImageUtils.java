package com.zqpet.common.utils;

import com.zqpet.common.exception.BusinessException;
import com.zqpet.common.exception.ErrorCode;
import lombok.extern.slf4j.Slf4j;
import net.coobird.thumbnailator.Thumbnails;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Slf4j
public class ImageUtils {

    private static final List<String> ALLOWED_TYPES = Arrays.asList(
            "image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"
    );

    private static final int MAX_WIDTH = 1200;
    private static final int MAX_HEIGHT = 1200;
    private static final long MAX_FILE_SIZE = 500 * 1024;
    private static final float COMPRESSION_QUALITY = 0.85f;

    public static void validateImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException(ErrorCode.IMAGE_UPLOAD_FAILED);
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType.toLowerCase())) {
            throw new BusinessException(ErrorCode.IMAGE_FORMAT_ERROR);
        }
    }

    public static byte[] compressImage(MultipartFile file) throws IOException {
        return compressImage(file.getInputStream());
    }

    public static byte[] compressImage(InputStream inputStream) throws IOException {
        try (ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
            Thumbnails.of(inputStream)
                    .size(MAX_WIDTH, MAX_HEIGHT)
                    .outputQuality(COMPRESSION_QUALITY)
                    .keepAspectRatio(true)
                    .toOutputStream(outputStream);

            byte[] compressedBytes = outputStream.toByteArray();

            if (compressedBytes.length > MAX_FILE_SIZE) {
                log.warn("压缩后图片大小 {} 仍超过限制，进一步压缩", compressedBytes.length);
                try (ByteArrayOutputStream finalOutput = new ByteArrayOutputStream()) {
                    Thumbnails.of(inputStream)
                            .size(MAX_WIDTH / 2, MAX_HEIGHT / 2)
                            .outputQuality(0.7f)
                            .keepAspectRatio(true)
                            .toOutputStream(finalOutput);
                    compressedBytes = finalOutput.toByteArray();
                }
            }

            log.debug("图片压缩完成，原始大小: {}，压缩后: {}", inputStream.available(), compressedBytes.length);
            return compressedBytes;
        }
    }

    public static String generateFileName(String originalName) {
        String extension = getExtension(originalName);
        return UUID.randomUUID().toString().replace("-", "") + "." + extension;
    }

    public static String getExtension(String fileName) {
        if (fileName == null || !fileName.contains(".")) {
            return "jpg";
        }
        return fileName.substring(fileName.lastIndexOf(".") + 1).toLowerCase();
    }

    public static boolean isImageType(String contentType) {
        return contentType != null && ALLOWED_TYPES.stream()
                .anyMatch(type -> type.equalsIgnoreCase(contentType));
    }
}
