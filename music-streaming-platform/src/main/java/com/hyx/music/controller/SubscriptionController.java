package com.hyx.music.controller;

import com.hyx.music.service.SubscriptionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/subscriptions")
@RequiredArgsConstructor
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getMySubscription(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(subscriptionService.getMySubscription(userDetails.getUsername()));
    }

    @PostMapping("/upgrade")
    public ResponseEntity<Map<String, Object>> upgrade(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String planName = body != null ? body.get("planName") : "ARTIST_PRO_MONTHLY";
        String paymentMethod = body != null ? body.get("paymentMethod") : "VIETQR";
        return ResponseEntity.ok(subscriptionService.upgradeSubscription(
                userDetails.getUsername(), planName, paymentMethod
        ));
    }

    @PostMapping("/cancel")
    public ResponseEntity<Map<String, Object>> cancelAutoRenew(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(subscriptionService.cancelAutoRenew(userDetails.getUsername()));
    }
}
