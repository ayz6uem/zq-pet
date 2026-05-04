package com.zqpet.entity.enums;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "领养人资料审核状态")
public enum AdopterProfileStatus {

    PENDING("PENDING", "待审核"),
    VERIFIED("VERIFIED", "已认证"),
    REJECTED("REJECTED", "已拒绝");

    private final String code;
    private final String desc;

    public static AdopterProfileStatus fromCode(String code) {
        if (code == null) {
            return PENDING;
        }
        for (AdopterProfileStatus status : values()) {
            if (status.code.equalsIgnoreCase(code)) {
                return status;
            }
        }
        return PENDING;
    }

    public boolean isVerified() {
        return this == VERIFIED;
    }
}
