package com.zqpet.service;

import com.zqpet.entity.dto.AdopterProfileCreateDTO;
import com.zqpet.entity.dto.AdopterProfileResponseDTO;
import com.zqpet.entity.entity.AdopterProfile;

public interface AdopterProfileService {

    AdopterProfileResponseDTO createProfile(AdopterProfileCreateDTO dto);

    AdopterProfileResponseDTO getProfileByUserId(Long userId);

    AdopterProfile getProfileEntityByUserId(Long userId);

    AdopterProfileResponseDTO getProfileById(Long profileId);

    AdopterProfile getProfileEntityById(Long profileId);

    AdopterProfileResponseDTO verifyProfile(Long profileId, Boolean passed, String comment);

    boolean isAdopterVerified(Long userId);

    boolean isProfileVerified(AdopterProfile profile);
}
