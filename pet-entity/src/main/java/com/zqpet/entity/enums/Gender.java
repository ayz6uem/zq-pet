package com.zqpet.entity.enums;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "宠物性别")
public enum Gender {

    MALE("MALE", "公"),
    FEMALE("FEMALE", "母"),
    UNKNOWN("UNKNOWN", "未知");

    private final String code;
    private final String desc;

    public static Gender fromCode(String code) {
        if (code == null) {
            return UNKNOWN;
        }
        for (Gender gender : values()) {
            if (gender.code.equalsIgnoreCase(code)) {
                return gender;
            }
        }
        return UNKNOWN;
    }
}
