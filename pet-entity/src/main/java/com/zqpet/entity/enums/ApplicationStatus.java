package com.zqpet.entity.enums;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.Arrays;
import java.util.List;

@Getter
@AllArgsConstructor
@Schema(description = "领养申请状态")
public enum ApplicationStatus {

    SUBMITTED("SUBMITTED", "已提交", "申请已提交，等待审核"),
    UNDER_REVIEW("UNDER_REVIEW", "审核中", "正在审核您的申请资料"),
    HOME_VISIT_SCHEDULED("HOME_VISIT_SCHEDULED", "已安排家访", "已安排家访，请等待家访结果"),
    APPROVED("APPROVED", "申请通过", "申请已通过，等待领养"),
    ADOPTED("ADOPTED", "已领养", "领养已完成"),
    REJECTED("REJECTED", "申请被拒", "申请未通过审核"),
    CANCELLED("CANCELLED", "已取消", "申请已被取消");

    private final String code;
    private final String desc;
    private final String displayMessage;

    public static ApplicationStatus fromCode(String code) {
        if (code == null) {
            return SUBMITTED;
        }
        for (ApplicationStatus status : values()) {
            if (status.code.equalsIgnoreCase(code)) {
                return status;
            }
        }
        return SUBMITTED;
    }

    public static List<ApplicationStatus> getActiveStatuses() {
        return Arrays.asList(SUBMITTED, UNDER_REVIEW, HOME_VISIT_SCHEDULED, APPROVED);
    }

    public static List<ApplicationStatus> getTerminalStatuses() {
        return Arrays.asList(ADOPTED, REJECTED, CANCELLED);
    }

    public boolean canTransitionTo(ApplicationStatus target) {
        return switch (this) {
            case SUBMITTED -> target == UNDER_REVIEW || target == CANCELLED;
            case UNDER_REVIEW -> target == HOME_VISIT_SCHEDULED || target == REJECTED || target == CANCELLED;
            case HOME_VISIT_SCHEDULED -> target == APPROVED || target == REJECTED || target == CANCELLED;
            case APPROVED -> target == ADOPTED || target == CANCELLED;
            case ADOPTED, REJECTED, CANCELLED -> false;
        };
    }

    public boolean isTerminal() {
        return getTerminalStatuses().contains(this);
    }
}
