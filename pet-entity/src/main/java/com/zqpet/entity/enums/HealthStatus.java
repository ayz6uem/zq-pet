package com.zqpet.entity.enums;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "健康状态")
public enum HealthStatus {

    HEALTHY("HEALTHY", "健康"),
    RECOVERING("RECOVERING", "康复中"),
    SPECIAL_NEEDS("SPECIAL_NEEDS", "特殊需求");

    private final String code;
    private final String desc;

    public static HealthStatus fromCode(String code) {
        if (code == null) {
            return HEALTHY;
        }
        for (HealthStatus status : values()) {
            if (status.code.equalsIgnoreCase(code)) {
                return status;
            }
        }
        return HEALTHY;
    }
}
