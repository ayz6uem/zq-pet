package com.zqpet.common.exception;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum ErrorCode {

    SUCCESS(200, "操作成功"),

    BAD_REQUEST(400, "请求参数错误"),
    UNAUTHORIZED(401, "未授权，请先登录"),
    FORBIDDEN(403, "无权限访问"),
    NOT_FOUND(404, "资源不存在"),

    SYSTEM_ERROR(500, "系统内部错误"),

    PET_NOT_FOUND(1001, "宠物不存在"),
    PET_NOT_AVAILABLE(1002, "该宠物不可领养"),
    PET_ALREADY_RESERVED(1003, "该宠物已被预约"),
    PET_ALREADY_ADOPTED(1004, "该宠物已被领养"),

    ADOPTER_NOT_VERIFIED(2001, "领养人未通过认证"),
    ADOPTER_NOT_FOUND(2002, "领养人资料不存在"),
    ADOPTER_ALREADY_EXISTS(2003, "领养人资料已存在"),

    APPLICATION_NOT_FOUND(3001, "领养申请不存在"),
    APPLICATION_STATUS_ERROR(3002, "申请状态不正确"),
    APPLICATION_ALREADY_EXISTS(3003, "您已对该宠物提交过申请"),

    SHELTER_NOT_FOUND(4001, "救助站不存在"),
    SHELTER_NOT_ACTIVE(4002, "救助站未激活"),

    IMAGE_UPLOAD_FAILED(5001, "图片上传失败"),
    IMAGE_FORMAT_ERROR(5002, "图片格式不支持"),
    IMAGE_SIZE_EXCEEDED(5003, "图片大小超过限制"),

    MATCHING_FAILED(6001, "匹配计算失败"),
    NO_MATCHING_PETS(6002, "暂无匹配的宠物");

    private final Integer code;
    private final String message;
}
