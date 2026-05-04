package com.zqpet.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.zqpet.common.exception.BusinessException;
import com.zqpet.common.exception.ErrorCode;
import com.zqpet.entity.dto.FollowUpCreateDTO;
import com.zqpet.entity.dto.FollowUpResponseDTO;
import com.zqpet.entity.entity.AdoptionApplication;
import com.zqpet.entity.entity.AdoptionFollowUp;
import com.zqpet.entity.enums.FollowUpType;
import com.zqpet.entity.enums.PetStatusAfterAdoption;
import com.zqpet.entity.mapper.AdoptionFollowUpMapStructMapper;
import com.zqpet.mapper.AdoptionApplicationMapper;
import com.zqpet.mapper.AdoptionFollowUpMapper;
import com.zqpet.service.AdoptionFollowUpService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdoptionFollowUpServiceImpl implements AdoptionFollowUpService {

    private final AdoptionFollowUpMapper followUpMapper;
    private final AdoptionApplicationMapper applicationMapper;
    private final AdoptionFollowUpMapStructMapper followUpMapperStruct;

    private static final int FOLLOW_UP_WEEK_DAYS = 7;
    private static final int FOLLOW_UP_MONTH_DAYS = 30;
    private static final int FOLLOW_UP_THREE_MONTH_DAYS = 90;

    @Override
    @Transactional
    public FollowUpResponseDTO createFollowUp(FollowUpCreateDTO dto) {
        AdoptionApplication application = applicationMapper.selectById(dto.getApplicationId());
        if (application == null) {
            throw new BusinessException(ErrorCode.APPLICATION_NOT_FOUND);
        }

        AdoptionFollowUp followUp = followUpMapperStruct.toEntity(dto);
        if (followUp.getFollowUpDate() == null) {
            followUp.setFollowUpDate(LocalDateTime.now());
        }
        followUp.setIsScheduled(false);

        followUpMapper.insert(followUp);

        log.info("创建回访记录: applicationId={}, type={}", dto.getApplicationId(), dto.getFollowUpType());

        return followUpMapperStruct.toResponse(followUp);
    }

    @Override
    @Transactional
    public FollowUpResponseDTO createFollowUp(AdoptionFollowUp followUp) {
        followUpMapper.insert(followUp);
        return followUpMapperStruct.toResponse(followUp);
    }

    @Override
    public List<FollowUpResponseDTO> getFollowUpsByApplicationId(Long applicationId) {
        LambdaQueryWrapper<AdoptionFollowUp> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AdoptionFollowUp::getApplicationId, applicationId)
                .orderByAsc(AdoptionFollowUp::getFollowUpDate);

        List<AdoptionFollowUp> followUps = followUpMapper.selectList(wrapper);

        return followUpMapperStruct.toResponseList(followUps);
    }

    @Override
    @Transactional
    public void createScheduledFollowUps(AdoptionApplication application) {
        if (application.getAdoptedAt() == null) {
            log.warn("领养时间为空，无法创建计划回访: applicationId={}", application.getId());
            return;
        }

        List<AdoptionFollowUp> scheduledFollowUps = Arrays.asList(
                buildScheduledFollowUp(application.getId(), FOLLOW_UP_WEEK_DAYS, "首周回访"),
                buildScheduledFollowUp(application.getId(), FOLLOW_UP_MONTH_DAYS, "月度回访"),
                buildScheduledFollowUp(application.getId(), FOLLOW_UP_THREE_MONTH_DAYS, "季度回访")
        );

        for (AdoptionFollowUp followUp : scheduledFollowUps) {
            followUpMapper.insert(followUp);
            log.info("创建计划回访: applicationId={}, followUpDate={}",
                    application.getId(), followUp.getFollowUpDate());
        }

        log.info("为申请 {} 创建了 {} 个计划回访", application.getId(), scheduledFollowUps.size());
    }

    @Override
    public AdoptionFollowUp buildScheduledFollowUp(Long applicationId, int daysAfterAdoption, String type) {
        LocalDateTime followUpDate = LocalDateTime.now().plusDays(daysAfterAdoption);

        FollowUpType followUpType = switch (daysAfterAdoption) {
            case FOLLOW_UP_WEEK_DAYS -> FollowUpType.PHONE;
            case FOLLOW_UP_MONTH_DAYS -> FollowUpType.HOME_VISIT;
            case FOLLOW_UP_THREE_MONTH_DAYS -> FollowUpType.PHOTO_UPDATE;
            default -> FollowUpType.PHONE;
        };

        return AdoptionFollowUp.builder()
                .applicationId(applicationId)
                .followUpDate(followUpDate)
                .followUpType(followUpType)
                .petStatus(PetStatusAfterAdoption.ADJUSTING_WELL)
                .notes("计划回访 - " + type)
                .isScheduled(true)
                .build();
    }
}
