package com.zqpet.entity.enums;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "回访类型")
public enum FollowUpType {

    PHONE("PHONE", "电话回访"),
    HOME_VISIT("HOME_VISIT", "家访回访"),
    PHOTO_UPDATE("PHOTO_UPDATE", "照片更新");

    private final String code;
    private final String desc;

    public static FollowUpType fromCode(String code) {
        if (code == null) {
            return PHONE;
        }
        for (FollowUpType type : values()) {
            if (type.code.equalsIgnoreCase(code)) {
                return type;
            }
        }
        return PHONE;
    }
}
