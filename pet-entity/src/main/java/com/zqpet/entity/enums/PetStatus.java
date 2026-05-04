package com.zqpet.entity.enums;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "宠物状态")
public enum PetStatus {

    AVAILABLE("AVAILABLE", "可领养"),
    ADOPTED("ADOPTED", "已领养"),
    RESERVED("RESERVED", "已预约"),
    IN_TREATMENT("IN_TREATMENT", "治疗中");

    private final String code;
    private final String desc;

    public static PetStatus fromCode(String code) {
        if (code == null) {
            return AVAILABLE;
        }
        for (PetStatus status : values()) {
            if (status.code.equalsIgnoreCase(code)) {
                return status;
            }
        }
        return AVAILABLE;
    }

    public boolean isAvailableForAdoption() {
        return this == AVAILABLE;
    }
}
