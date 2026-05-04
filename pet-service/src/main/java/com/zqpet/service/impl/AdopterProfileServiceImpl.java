package com.zqpet.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.zqpet.common.exception.BusinessException;
import com.zqpet.common.exception.ErrorCode;
import com.zqpet.entity.dto.AdopterProfileCreateDTO;
import com.zqpet.entity.dto.AdopterProfileResponseDTO;
import com.zqpet.entity.entity.AdopterProfile;
import com.zqpet.entity.enums.AdopterProfileStatus;
import com.zqpet.entity.mapper.AdopterProfileMapStructMapper;
import com.zqpet.mapper.AdopterProfileMapper;
import com.zqpet.service.AdopterProfileService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdopterProfileServiceImpl implements AdopterProfileService {

    private final AdopterProfileMapper adopterProfileMapper;
    private final AdopterProfileMapStructMapper profileMapper;

    @Override
    @Transactional
    public AdopterProfileResponseDTO createProfile(AdopterProfileCreateDTO dto) {
        LambdaQueryWrapper<AdopterProfile> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AdopterProfile::getUserId, dto.getUserId());
        AdopterProfile existing = adopterProfileMapper.selectOne(wrapper);

        if (existing != null) {
            throw new BusinessException(ErrorCode.ADOPTER_ALREADY_EXISTS);
        }

        AdopterProfile profile = profileMapper.toEntity(dto);
        profile.setStatus(AdopterProfileStatus.PENDING);
        adopterProfileMapper.insert(profile);

        log.info("创建领养人资料成功: userId={}, name={}", dto.getUserId(), dto.getName());

        return profileMapper.toResponse(profile);
    }

    @Override
    public AdopterProfileResponseDTO getProfileByUserId(Long userId) {
        AdopterProfile profile = getProfileEntityByUserId(userId);
        if (profile == null) {
            return null;
        }
        return profileMapper.toResponse(profile);
    }

    @Override
    public AdopterProfile getProfileEntityByUserId(Long userId) {
        LambdaQueryWrapper<AdopterProfile> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AdopterProfile::getUserId, userId);
        return adopterProfileMapper.selectOne(wrapper);
    }

    @Override
    public AdopterProfileResponseDTO getProfileById(Long profileId) {
        AdopterProfile profile = getProfileEntityById(profileId);
        return profileMapper.toResponse(profile);
    }

    @Override
    public AdopterProfile getProfileEntityById(Long profileId) {
        AdopterProfile profile = adopterProfileMapper.selectById(profileId);
        if (profile == null) {
            throw new BusinessException(ErrorCode.ADOPTER_NOT_FOUND);
        }
        return profile;
    }

    @Override
    @Transactional
    public AdopterProfileResponseDTO verifyProfile(Long profileId, Boolean passed, String comment) {
        AdopterProfile profile = getProfileEntityById(profileId);

        if (passed) {
            profile.setStatus(AdopterProfileStatus.VERIFIED);
        } else {
            profile.setStatus(AdopterProfileStatus.REJECTED);
        }
        profile.setReviewComment(comment);

        adopterProfileMapper.updateById(profile);

        log.info("审核领养人资料: profileId={}, passed={}", profileId, passed);

        return profileMapper.toResponse(profile);
    }

    @Override
    public boolean isAdopterVerified(Long userId) {
        AdopterProfile profile = getProfileEntityByUserId(userId);
        return isProfileVerified(profile);
    }

    @Override
    public boolean isProfileVerified(AdopterProfile profile) {
        if (profile == null) {
            return false;
        }
        return AdopterProfileStatus.VERIFIED == profile.getStatus();
    }
}
