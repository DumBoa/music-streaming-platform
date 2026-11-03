package com.hyx.music.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
        name = "track_fingerprint_buckets",
        indexes = {
                @Index(name = "idx_fp_bucket_subhash", columnList = "sub_hash"),
                @Index(name = "idx_fp_bucket_track", columnList = "track_id")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TrackFingerprintBucket {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "track_id", nullable = false)
    private Long trackId;

    @Column(name = "sub_hash", nullable = false)
    private Integer subHash;

    @Column(name = "frame_offset", nullable = false)
    private Integer frameOffset;
}
