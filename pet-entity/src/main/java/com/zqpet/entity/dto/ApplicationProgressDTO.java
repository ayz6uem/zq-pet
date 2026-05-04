package com.zqpet.entity.dto;

import com.zqpet.entity.enums.ApplicationStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "申请进度详情")
public class ApplicationProgressDTO {

    @Schema(description = "申请ID")
    private Long applicationId;

    @Schema(description = "当前状态")
    private ApplicationStatus currentStatus;

    @Schema(description = "当前状态描述")
    private String currentStatusDesc;

    @Schema(description = "是否已完成")
    private Boolean isCompleted;

    @Schema(description = "进度时间线")
    private List<ProgressTimelineItem> timeline;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "进度时间线项")
    public static class ProgressTimelineItem {

        @Schema(description = "状态")
        private ApplicationStatus status;

        @Schema(description = "状态描述")
        private String statusDesc;

        @Schema(description = "显示消息")
        private String displayMessage;

        @Schema(description = "时间")
        private LocalDateTime time;

        @Schema(description = "是否已完成")
        private Boolean isCompleted;

        @Schema(description = "是否当前状态")
        private Boolean isCurrent;

        @Schema(description = "备注")
        private String comment;
    }
}
