package com.zqpet.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zqpet.common.exception.BusinessException;
import com.zqpet.common.exception.ErrorCode;
import com.zqpet.entity.dto.*;
import com.zqpet.entity.entity.AdopterProfile;
import com.zqpet.entity.entity.AdoptionApplication;
import com.zqpet.entity.entity.Pet;
import com.zqpet.entity.entity.Shelter;
import com.zqpet.entity.enums.ApplicationStatus;
import com.zqpet.entity.enums.PetStatus;
import com.zqpet.entity.mapper.AdoptionApplicationMapStructMapper;
import com.zqpet.mapper.*;
import com.zqpet.service.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdoptionApplicationServiceImpl implements AdoptionApplicationService {

    private final AdoptionApplicationMapper applicationMapper;
    private final AdopterProfileMapper adopterProfileMapper;
    private final PetMapper petMapper;
    private final ShelterMapper shelterMapper;
    private final AdoptionApplicationMapStructMapper applicationMapperStruct;

    private final AdopterProfileService adopterProfileService;
    private final PetService petService;
    private final AdoptionFollowUpService followUpService;

    @Override
    @Transactional
    public ApplicationResponseDTO submitApplication(Long userId, ApplicationCreateDTO dto) {
        AdopterProfile adopter = adopterProfileService.getProfileEntityByUserId(userId);

        if (adopter == null) {
            throw new BusinessException(ErrorCode.ADOPTER_NOT_FOUND);
        }

        Pet pet = petService.getPetEntityById(dto.getPetId());

        validateApplicationEligibility(pet, adopter);

        if (hasActiveApplicationForPet(adopter.getId(), pet.getId())) {
            throw new BusinessException(ErrorCode.APPLICATION_ALREADY_EXISTS);
        }

        AdoptionApplication application = AdoptionApplication.builder()
                .petId(pet.getId())
                .adopterId(adopter.getId())
                .shelterId(pet.getShelterId())
                .status(ApplicationStatus.SUBMITTED)
                .applicationForm(dto.getApplicationForm())
                .build();

        applicationMapper.insert(application);

        log.info("提交领养申请成功: applicationId={}, petId={}, adopterId={}",
                application.getId(), pet.getId(), adopter.getId());

        return toResponseWithDetails(application, pet, adopter);
    }

    @Override
    public Page<ApplicationResponseDTO> getMyApplications(Long userId, Long current, Long size) {
        AdopterProfile adopter = adopterProfileService.getProfileEntityByUserId(userId);
        if (adopter == null) {
            return new Page<>(current, size, 0);
        }

        Page<AdoptionApplication> page = new Page<>(current, size);
        LambdaQueryWrapper<AdoptionApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AdoptionApplication::getAdopterId, adopter.getId())
                .orderByDesc(AdoptionApplication::getCreatedAt);

        Page<AdoptionApplication> applicationPage = applicationMapper.selectPage(page, wrapper);

        List<ApplicationResponseDTO> records = applicationPage.getRecords().stream()
                .map(this::toResponseWithDetails)
                .toList();

        Page<ApplicationResponseDTO> resultPage = new Page<>(current, size, applicationPage.getTotal());
        resultPage.setRecords(records);

        return resultPage;
    }

    @Override
    public ApplicationProgressDTO getApplicationProgress(Long applicationId) {
        AdoptionApplication application = getApplicationEntityById(applicationId);

        List<ApplicationProgressDTO.ProgressTimelineItem> timeline = buildTimeline(application);

        return ApplicationProgressDTO.builder()
                .applicationId(application.getId())
                .currentStatus(application.getStatus())
                .currentStatusDesc(application.getStatus().getDesc())
                .isCompleted(application.getStatus().isTerminal())
                .timeline(timeline)
                .build();
    }

    @Override
    public ApplicationResponseDTO getApplicationById(Long applicationId) {
        AdoptionApplication application = getApplicationEntityById(applicationId);
        return toResponseWithDetails(application);
    }

    @Override
    public AdoptionApplication getApplicationEntityById(Long applicationId) {
        AdoptionApplication application = applicationMapper.selectById(applicationId);
        if (application == null) {
            throw new BusinessException(ErrorCode.APPLICATION_NOT_FOUND);
        }
        return application;
    }

    @Override
    @Transactional
    public ApplicationResponseDTO reviewApplication(Long applicationId, String comment, Boolean passed) {
        AdoptionApplication application = getApplicationEntityById(applicationId);

        if (application.getStatus() != ApplicationStatus.SUBMITTED) {
            throw new BusinessException(ErrorCode.APPLICATION_STATUS_ERROR);
        }

        if (passed) {
            application.setStatus(ApplicationStatus.UNDER_REVIEW);
        } else {
            application.setStatus(ApplicationStatus.REJECTED);
        }
        application.setReviewComment(comment);
        applicationMapper.updateById(application);

        log.info("审核申请: applicationId={}, passed={}", applicationId, passed);

        return toResponseWithDetails(application);
    }

    @Override
    @Transactional
    public ApplicationResponseDTO scheduleHomeVisit(Long applicationId, LocalDate visitDate) {
        AdoptionApplication application = getApplicationEntityById(applicationId);

        if (!application.getStatus().canTransitionTo(ApplicationStatus.HOME_VISIT_SCHEDULED)) {
            throw new BusinessException(ErrorCode.APPLICATION_STATUS_ERROR);
        }

        application.setStatus(ApplicationStatus.HOME_VISIT_SCHEDULED);
        application.setHomeVisitDate(visitDate);
        applicationMapper.updateById(application);

        log.info("安排家访: applicationId={}, visitDate={}", applicationId, visitDate);

        return toResponseWithDetails(application);
    }

    @Override
    @Transactional
    public ApplicationResponseDTO approveApplication(Long applicationId, String comment) {
        AdoptionApplication application = getApplicationEntityById(applicationId);

        if (!application.getStatus().canTransitionTo(ApplicationStatus.APPROVED)) {
            throw new BusinessException(ErrorCode.APPLICATION_STATUS_ERROR);
        }

        application.setStatus(ApplicationStatus.APPROVED);
        application.setReviewComment(comment);
        applicationMapper.updateById(application);

        Pet pet = petService.getPetEntityById(application.getPetId());
        if (pet.getStatus() == PetStatus.AVAILABLE) {
            petService.updatePetStatus(pet.getId(), PetStatus.RESERVED);
        }

        log.info("批准申请: applicationId={}", applicationId);

        return toResponseWithDetails(application);
    }

    @Override
    @Transactional
    public ApplicationResponseDTO rejectApplication(Long applicationId, String comment) {
        AdoptionApplication application = getApplicationEntityById(applicationId);

        if (application.getStatus().isTerminal()) {
            throw new BusinessException(ErrorCode.APPLICATION_STATUS_ERROR);
        }

        application.setStatus(ApplicationStatus.REJECTED);
        application.setReviewComment(comment);
        applicationMapper.updateById(application);

        log.info("拒绝申请: applicationId={}", applicationId);

        return toResponseWithDetails(application);
    }

    @Override
    @Transactional
    public ApplicationResponseDTO cancelApplication(Long applicationId, Long userId) {
        AdoptionApplication application = getApplicationEntityById(applicationId);

        AdopterProfile adopter = adopterProfileService.getProfileEntityByUserId(userId);
        if (adopter == null || !adopter.getId().equals(application.getAdopterId())) {
            throw new BusinessException(ErrorCode.FORBIDDEN);
        }

        if (application.getStatus().isTerminal()) {
            throw new BusinessException(ErrorCode.APPLICATION_STATUS_ERROR);
        }

        application.setStatus(ApplicationStatus.CANCELLED);
        applicationMapper.updateById(application);

        Pet pet = petService.getPetEntityById(application.getPetId());
        if (pet.getStatus() == PetStatus.RESERVED) {
            petService.updatePetStatus(pet.getId(), PetStatus.AVAILABLE);
        }

        log.info("取消申请: applicationId={}", applicationId);

        return toResponseWithDetails(application);
    }

    @Override
    @Transactional
    public ApplicationResponseDTO completeAdoption(Long applicationId) {
        AdoptionApplication application = getApplicationEntityById(applicationId);

        if (!application.getStatus().canTransitionTo(ApplicationStatus.ADOPTED)) {
            throw new BusinessException(ErrorCode.APPLICATION_STATUS_ERROR);
        }

        application.setStatus(ApplicationStatus.ADOPTED);
        application.setAdoptedAt(LocalDateTime.now());
        applicationMapper.updateById(application);

        petService.updatePetStatus(application.getPetId(), PetStatus.ADOPTED);

        followUpService.createScheduledFollowUps(application);

        log.info("完成领养: applicationId={}, petId={}", applicationId, application.getPetId());

        return toResponseWithDetails(application);
    }

    @Override
    public boolean canApplyForPet(Pet pet, AdopterProfile adopter) {
        if (!adopterProfileService.isProfileVerified(adopter)) {
            return false;
        }

        if (!pet.getStatus().isAvailableForAdoption()) {
            return false;
        }

        if (hasActiveApplicationForPet(adopter.getId(), pet.getId())) {
            return false;
        }

        return true;
    }

    @Override
    public void validateApplicationEligibility(Pet pet, AdopterProfile adopter) {
        if (!adopterProfileService.isProfileVerified(adopter)) {
            throw new BusinessException(ErrorCode.ADOPTER_NOT_VERIFIED);
        }

        if (pet.getStatus() == PetStatus.ADOPTED) {
            throw new BusinessException(ErrorCode.PET_ALREADY_ADOPTED);
        }

        if (pet.getStatus() == PetStatus.RESERVED) {
            throw new BusinessException(ErrorCode.PET_ALREADY_RESERVED);
        }

        if (!pet.getStatus().isAvailableForAdoption()) {
            throw new BusinessException(ErrorCode.PET_NOT_AVAILABLE);
        }
    }

    @Override
    public boolean hasActiveApplicationForPet(Long adopterId, Long petId) {
        LambdaQueryWrapper<AdoptionApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AdoptionApplication::getAdopterId, adopterId)
                .eq(AdoptionApplication::getPetId, petId)
                .in(AdoptionApplication::getStatus, ApplicationStatus.getActiveStatuses());

        return applicationMapper.selectCount(wrapper) > 0;
    }

    @Override
    public List<ApplicationResponseDTO> getApplicationsByShelterId(Long shelterId, Long current, Long size) {
        Page<AdoptionApplication> page = new Page<>(current, size);
        LambdaQueryWrapper<AdoptionApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AdoptionApplication::getShelterId, shelterId)
                .orderByDesc(AdoptionApplication::getCreatedAt);

        Page<AdoptionApplication> applicationPage = applicationMapper.selectPage(page, wrapper);

        return applicationPage.getRecords().stream()
                .map(this::toResponseWithDetails)
                .toList();
    }

    private List<ApplicationProgressDTO.ProgressTimelineItem> buildTimeline(AdoptionApplication application) {
        List<ApplicationProgressDTO.ProgressTimelineItem> timeline = new ArrayList<>();
        ApplicationStatus currentStatus = application.getStatus();

        List<ApplicationStatus> statusOrder = Arrays.asList(
                ApplicationStatus.SUBMITTED,
                ApplicationStatus.UNDER_REVIEW,
                ApplicationStatus.HOME_VISIT_SCHEDULED,
                ApplicationStatus.APPROVED,
                ApplicationStatus.ADOPTED
        );

        int currentIndex = statusOrder.indexOf(currentStatus);

        for (int i = 0; i < statusOrder.size(); i++) {
            ApplicationStatus status = statusOrder.get(i);
            boolean isCompleted = i < currentIndex ||
                    (i == currentIndex && !ApplicationStatus.getActiveStatuses().contains(currentStatus));
            boolean isCurrent = i == currentIndex;

            if (ApplicationStatus.getActiveStatuses().contains(currentStatus) && i <= currentIndex) {
                isCompleted = i < currentIndex;
            }

            timeline.add(ApplicationProgressDTO.ProgressTimelineItem.builder()
                    .status(status)
                    .statusDesc(status.getDesc())
                    .displayMessage(status.getDisplayMessage())
                    .time(getStatusTime(application, status))
                    .isCompleted(isCompleted)
                    .isCurrent(isCurrent)
                    .comment(getStatusComment(application, status))
                    .build());
        }

        if (currentStatus == ApplicationStatus.REJECTED || currentStatus == ApplicationStatus.CANCELLED) {
            timeline.add(ApplicationProgressDTO.ProgressTimelineItem.builder()
                    .status(currentStatus)
                    .statusDesc(currentStatus.getDesc())
                    .displayMessage(currentStatus.getDisplayMessage())
                    .time(application.getUpdatedAt())
                    .isCompleted(true)
                    .isCurrent(true)
                    .comment(application.getReviewComment())
                    .build());
        }

        return timeline;
    }

    private LocalDateTime getStatusTime(AdoptionApplication application, ApplicationStatus status) {
        return switch (status) {
            case SUBMITTED -> application.getCreatedAt();
            case ADOPTED -> application.getAdoptedAt();
            default -> application.getUpdatedAt();
        };
    }

    private String getStatusComment(AdoptionApplication application, ApplicationStatus status) {
        if (status == ApplicationStatus.REJECTED || status == ApplicationStatus.CANCELLED) {
            return application.getReviewComment();
        }
        return null;
    }

    private ApplicationResponseDTO toResponseWithDetails(AdoptionApplication application) {
        Pet pet = petMapper.selectById(application.getPetId());
        AdopterProfile adopter = adopterProfileMapper.selectById(application.getAdopterId());
        return toResponseWithDetails(application, pet, adopter);
    }

    private ApplicationResponseDTO toResponseWithDetails(AdoptionApplication application, Pet pet, AdopterProfile adopter) {
        ApplicationResponseDTO response = applicationMapperStruct.toResponse(application);

        if (pet != null) {
            response.setPetName(pet.getName());
            if (pet.getImages() != null && !pet.getImages().isEmpty()) {
                response.setPetMainImage(pet.getImages().get(0));
            }
        }

        if (adopter != null) {
            response.setAdopterName(adopter.getName());
            response.setAdopterPhone(adopter.getPhone());
        }

        if (application.getShelterId() != null) {
            Shelter shelter = shelterMapper.selectById(application.getShelterId());
            if (shelter != null) {
                response.setShelterName(shelter.getName());
            }
        }

        return response;
    }
}
