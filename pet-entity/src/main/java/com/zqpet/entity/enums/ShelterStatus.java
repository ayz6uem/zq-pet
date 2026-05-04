package com.zqpet.entity.enums;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "救助站状态")
public enum ShelterStatus {

    ACTIVE("ACTIVE", "正常运营"),
    INACTIVE("INACTIVE", "暂停运营");

    private final String code;
    private final String desc;

    public static ShelterStatus fromCode(String code) {
        if (code == null) {
            return INACTIVE;
        }
        for (ShelterStatus status : values()) {
            if (status.code.equalsIgnoreCase(code)) {
                return status;
            }
        }
        return INACTIVE;
    }

    public boolean isActive() {
        return this == ACTIVE;
    }
}
