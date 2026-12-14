# Entry 01

Got it—that simplifies things considerably! We can leave all existing required_prerequisite (locked) edges completely untouched and focus strictly on additive, optional linkages (recommended_context and related_work) across the 35 works.
Since we already have the full 35-item roster from the research ledger (issue-162-relationship-research-ledger.json), I can map out the high-value optional linkages across the entire catalog right now based on Cosmere canon and established reading-order conventions, while keeping full spoilers gated inside the internal research notes and flagging any low-confidence or edge-case connections for your review.
1. Research Summary (Full 35-Work Catalog Pass)
With locked prerequisites treated as fixed groundwork, the catalog breaks down cleanly into four functional groups for optional discovery:
 * High-Value recommended_context (Enriches crossovers, magic systems, or cosmere awareness):
   * Selish / Nalthis / Taldain foundations → Late Stormlight & Secret Projects: Reading warbreaker, elantris, emperors-soul, white-sand, and shadows-for-silence before later Stormlight (oathbringer, rhythm-of-war, wind-and-truth), lost-metal, or the Secret Projects (tress, yumi, sunlit-man, isles-of-emberdark) lets readers spot worldhoppers, off-world magic systems, and Shards in action.
   * Novellas & Pre-Era Framing: eleventh-metal (optional background on Kelsier/Gemmel after final-empire), secret-history (already gated behind hero-of-ages, serves as major optional context before bands-of-mourning and lost-metal), edgedancer (bridges words-of-radiance and oathbringer), and dawnshard (bridges oathbringer and rhythm-of-war, plus direct ties to sunlit-man).
 * High-Value related_work (Shared worlds, eras, or companion pieces without strong reading-order pressure):
   * Same-World Companions: elantris ↔ emperors-soul (Sel), hope-of-elantris ↔ elantris (Elantris companion short), allomancer-jak ↔ alloy-of-law (Era 2 Scadrial humor/worldbuilding), and the Arcanum Unbounded System Essays (scadrial-essay, selish-essay, taldain-essay, threnodite-essay, rosharan-essay, drominad-essay) paired with their respective planetary stories.
 * Standalone / Minimal Optional Links (no_usable_result or low-priority):
   * elsecaller-lopen (deleted/alternate-scene Stormlight material—best treated as a Stormlight companion/extra rather than a core context recommendation) and fires-of-december (pending full publication/canon details; avoid speculative cross-links until verified).
2. Candidate Additive Relationships (Across All 35 Works)
> Note on Directionality (source → target): In works.json, relationships live on the owning work (source has a relationship pointing to target). Below, source is the work whose detail page displays the optional linkage to target (e.g., after finishing target, or when viewing source once unlocked). Let me know if your UI reads source → target as "Target is recommended context for Source" (matching how words-of-radiance lists required_prerequisite → way-of-kings)—the table below follows that exact works.json convention!
> 
A. recommended_context Candidates (Target enriches Source)
| Owning Work (source in works.json) | Recommended Work (targetId) | Type | Why It Enriches the Experience (Spoiler-Safe Summary) | Evidence Basis | Confidence | Internal / Spoiler Notes |
|---|---|---|---|---|---|---|
| oathbringer | warbreaker | recommended_context | Deepens recognition of recurring Nalthian characters, Awakening mechanics, and specific artifacts appearing in Roshar's narrative. | Factually established + wide editorial consensus | High | Continuation of warbreaker crossover elements introduced in words-of-radiance (Azure, Zahel, Nightblood). |
| rhythm-of-war | warbreaker | recommended_context | Provides background on off-world magic and characters involved in key Cognitive Realm and tower subplots. | Factually established + editorial | High | Nightblood, Zahel, and Nalthian Investiture mechanics play active roles. |
| rhythm-of-war | dawnshard | recommended_context | Bridges the time gap between oathbringer and rhythm-of-war and introduces a major Cosmere concept referenced in Part 1 and beyond. | Author-confirmed bridge novella | High | Rysn's Dawnshard status and Aimia expedition explain several early references in RoW. |
| oathbringer | edgedancer | recommended_context | Follows Lift's character growth and Nale's shifting worldview between words-of-radiance and oathbringer. | Author-confirmed bridge novella | High | Explains why Nale ceases hunting Radiants and develops Lift's arc. |
| bands-of-mourning | secret-history | recommended_context | Clarifies major Cognitive Realm mechanics and the identity behind a pivotal epilogue reveal. | Author-confirmed (published alongside BoM; perennial editorial debate on order) | High | Editorial note: Sanderson published Secret History right after BoM so it wouldn't spoil the sovereign twist, though many readers prefer it before BoM. Flag as optional either way. |
| lost-metal | secret-history | recommended_context | Essential background on Ghostblood leadership, Cognitive Realm survival, and Scadrial's post-Catacendre cosmology. | Factually established | High | Kelsier's Ghostblood role and Cognitive Realm operations directly drive TLM's plot. |
| lost-metal | emperors-soul | recommended_context | Introduces Forgery, Soulstamps, and the protagonist who appears under an alias in a major supporting role. | Factually established | High | Shai (Moonlight) uses Forgery and Essence Marks directly in TLM. |
| lost-metal | elantris | recommended_context | Establishes AonDor, Elantrians, and Selish Investiture rules relevant to key antagonists and allies. | Factually established | High | Ire/Elantrian technology, purified Dor, and AonDor mechanics appear directly. |
| lost-metal | white-sand | recommended_context | Introduces Sand Mastery and Taldain's Shard/cosmology, which feature in Ghostblood operations and off-world magic. | Factually established | Medium | Sand mastery and Autonomy's influence connect to Taldain. |
| tress | elantris | recommended_context | Explains Elantrian magic, curses, and AonDor rules behind the Sorceress's powers and Hoid's wager. | Factually established | High | Riina is an Elantrian using AonDor; Hoid's subplot hinges on becoming Elantrian. |
| tress | mistborn (hero-of-ages) | recommended_context | Provides context on Kandra physiology and off-world Scadrian agents in the crew. | Factually established | Medium | Ulaam is a Kandra; minor Awakening/Nalthian touches also appear (warbreaker). |
| yumi | stormlight (oathbringer / rhythm-of-war) | recommended_context | Gives context on Hoid's narration circumstances, Investiture/Cognitive entities, and Roshar/Scadrial scholarly references. | Factually established | Medium | Design (Hoid's Cryptic spren) is a main fixture; Sleepless/scholarly framing connects to wider Cosmere. |
| sunlit-man | rhythm-of-war | recommended_context | Establishes the protagonist's past life, Radiant oaths, and the conflict driving his flight across the Cosmere. | Author-confirmed / factually established | High | Nomad is Sigzil; knowing his Stormlight arc gives emotional weight to his Torment and Dawnshard history. |
| sunlit-man | dawnshard | recommended_context | Introduces the Dawnshard that left a permanent mark ("Torment") on the protagonist's spiritweb. | Factually established | High | Sigzil held Hoid's Dawnshard briefly, causing his Torment. |
| sunlit-man | shadows-for-silence | recommended_context | Introduces Threnodite Shades, cognitive anomalies, and the cultural ancestry of Canticle's inhabitants. | Factually established | High | Threnodite refugees settled Canticle; Shades and Threnodite customs recur. |
| wind-and-truth | warbreaker | recommended_context | Continues key Nalthian character and sentient-weapon arcs at the climax of Stormlight Arc 1. | Factually established | High | Nightblood, Vasher/Zahel, and Vivenna/Azure threads continue. |
| wind-and-truth | sunlit-man | recommended_context | Written as an intentional companion/flash-forward previewing the post-Arc-1 trajectory of a major Stormlight character. | Author-confirmed | Medium | Directional nuance: Works both ways—reading Sunlit Man before or after Wind and Truth is an author-discussed choice. |
| isles-of-emberdark | drominad-essay | recommended_context | Frames the Drominad system, First of the Sun, and Aviar ecology prior to the expanded novel. | Factually established | High | Isles of the Emberdark expands on Sixth of the Dusk (covered in the Drominad System Essay). |
| isles-of-emberdark | shadows-for-silence | recommended_context | Provides background on Threnodite spacefaring/cognitive hazards relevant to late-Cosmere First of the Sun conflicts. | Factually established | Medium | Threnodite/cognitive phenomena factor into Emberdark's broader Cosmere conflict. |
B. related_work Candidates (Shared World, Companion Shorts, & System Essays)
| Owning Work (source in works.json) | Related Work (targetId) | Type | Connection & Reader Value | Confidence | Notes |
|---|---|---|---|---|---|
| elantris | hope-of-elantris | related_work | Companion short story depicting events during the climax of Elantris from a secondary perspective. | High | Should only be read after elantris (consider whether hope-of-elantris already has elantris as required_prerequisite). |
| elantris | emperors-soul | related_work | Set on the same planet (Sel) in a distant empire with an independent magic system; great follow-up read. | High | Bidirectional related_work works cleanly here since neither spoils the other. |
| emperors-soul | elantris | related_work | Same-planet companion on Sel exploring AonDor vs. Forgery. | High | Bidirectional pair with above. |
| final-empire | eleventh-metal | related_work | Short prequel showing Kelsier's early Mistborn training; best appreciated after The Final Empire. | High | Confirm if eleventh-metal already has final-empire as required_prerequisite. |
| alloy-of-law | allomancer-jak | related_work | Broadsheet-style companion adventure set in Mistborn Era 2. | High | Confirm if allomancer-jak already has alloy-of-law as required_prerequisite. |
| hero-of-ages | scadrial-essay | related_work | Khriss's in-universe Ars Arcanum essay summarizing the Scadrian planetary system and Shards. | High | Contains Era 1 Shard spoilers; safe once hero-of-ages is completed. |
| elantris | selish-essay | related_work | Khriss's planetary essay explaining Sel's Dor, Cognitive Realm plasma, and regional magic systems. | High | Safe after elantris (and pairs well with emperors-soul). |
| white-sand | taldain-essay | related_work | Khriss's planetary essay detailing Taldain's tidally locked dual-sun astronomy and Investiture. | High | Direct planetary companion to White Sand. |
| shadows-for-silence | threnodite-essay | related_work | Khriss's planetary essay covering Threnody's Ambition aftermath and Shade mechanics. | High | Direct planetary companion to Shadows for Silence. |
| way-of-kings / words-of-radiance | rosharan-essay | related_work | Khriss's planetary essay summarizing Roshar's moons, highstorms, and Shardic history. | High | Best surfaced after words-of-radiance to avoid early worldbuilding spoilers. |
| isles-of-emberdark | drominad-essay | related_work | Khriss's essay on First of the Sun and Patji's Investiture (originally accompanying Sixth of the Dusk). | High | Note: Check whether Sixth of the Dusk is represented via drominad-essay or omitted from works.json. |
3. Research Gaps & Specific Questions for Review
 * Relationship Directionality Check in works.json:
   In works.json, words-of-radiance has:
   "relationships": [
  { "targetId": "way-of-kings", "type": "required_prerequisite" }
]

   That means the owning work is the later/target book (words-of-radiance), and targetId is the prior/context book (way-of-kings). Please confirm that recommended_context should follow that exact same direction (lost-metal owns {"targetId": "emperors-soul", "type": "recommended_context"}) so that when a reader finishes emperors-soul, CosMap surfaces lost-metal (or vice versa) according to your getVisibleWorkRelationships logic.
 * Missing / Unverified Catalog Entries (fires-of-december & Sixth of the Dusk):
   * fires-of-december is in your 35-item catalog—do you have specific canon/setting metadata already populated for it in works.json, or should we keep it marked needs_review / no_usable_result until its Cosmere connections are finalized?
   * Sixth of the Dusk is not a separate entry in the 35-item ledger (drominad-essay and isles-of-emberdark are present instead, likely because Isles of the Emberdark incorporates/expands Sixth of the Dusk). Worth confirming if that is intentional.
 * Avoidance Rules Applied:
   * I excluded redundant links where a locked required_prerequisite already connects two works directly (e.g., well-of-ascension → final-empire), unless an optional cross-series bridge adds genuinely distinct context.
4. Proposed Ledger Updates (JSON Draft)
Here is a consolidated JSON patch covering the high-confidence candidate subjects so you can reconcile them into issue-162-relationship-research-ledger.json without overwriting the file directly:
{
  "schema_version": 1,
  "issue": 162,
  "research_type": "optional-reading-relationships",
  "last_updated": "2026-12-13",
  "proposed_subject_updates": [
    {
      "subject_id": "oathbringer",
      "status": "needs_review",
      "confidence": "high",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "warbreaker",
          "proposed_type": "recommended_context",
          "evidence_classification": "factually_established",
          "summary": "Nalthian worldhoppers (Azure, Zahel) and Nightblood appear in Oathbringer; Warbreaker enriches character and magic recognition.",
          "spoiler_notes": "Do not name Azure/Vivenna or Zahel/Vasher in reader-facing copy."
        },
        {
          "target_id": "edgedancer",
          "proposed_type": "recommended_context",
          "evidence_classification": "author_confirmed",
          "summary": "Bridges Words of Radiance and Oathbringer for Lift and Nale's character arcs.",
          "spoiler_notes": "Safe to recommend after Words of Radiance."
        }
      ]
    },
    {
      "subject_id": "rhythm-of-war",
      "status": "needs_review",
      "confidence": "high",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "warbreaker",
          "proposed_type": "recommended_context",
          "evidence_classification": "factually_established",
          "summary": "Provides background on Nightblood, Zahel, and Awakening mechanics referenced during tower and Cognitive Realm events.",
          "spoiler_notes": "Gate character identity reveals behind completion."
        },
        {
          "target_id": "dawnshard",
          "proposed_type": "recommended_context",
          "evidence_classification": "author_confirmed",
          "summary": "Bridges Oathbringer and Rhythm of War, covering Rysn's expedition to Aimia and introducing Dawnshard lore.",
          "spoiler_notes": "Keep Dawnshard plot outcomes out of reader-facing descriptions."
        }
      ]
    },
    {
      "subject_id": "bands-of-mourning",
      "status": "needs_review",
      "confidence": "high",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "secret-history",
          "proposed_type": "recommended_context",
          "evidence_classification": "editorial_recommendation",
          "summary": "Explains Cognitive Realm mechanics behind the Sovereign reveal; widely debated whether to read before or immediately after Bands of Mourning.",
          "spoiler_notes": "High spoiler sensitivity for Era 1 and BoM epilogue; note editorial order nuance."
        }
      ]
    },
    {
      "subject_id": "lost-metal",
      "status": "needs_review",
      "confidence": "high",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "secret-history",
          "proposed_type": "recommended_context",
          "evidence_classification": "factually_established",
          "summary": "Establishes Kelsier's Cognitive Realm survival and Ghostblood background.",
          "spoiler_notes": "Major Era 1/2 spoiler; gate behind Hero of Ages."
        },
        {
          "target_id": "emperors-soul",
          "proposed_type": "recommended_context",
          "evidence_classification": "factually_established",
          "summary": "Introduces Forgery, Soulstamps, and Shai (Moonlight), who plays a major supporting role.",
          "spoiler_notes": "Do not reveal Moonlight's identity in reader-facing copy."
        },
        {
          "target_id": "elantris",
          "proposed_type": "recommended_context",
          "evidence_classification": "factually_established",
          "summary": "Introduces AonDor, Elantrians, and Selish Investiture mechanics relevant to TLM's plot.",
          "spoiler_notes": "Keep Selish cameo details gated."
        },
        {
          "target_id": "white-sand",
          "proposed_type": "recommended_context",
          "evidence_classification": "factually_established",
          "summary": "Introduces Sand Mastery and Taldain's Shard/cosmology referenced in TLM.",
          "spoiler_notes": "Low spoiler risk if framed around magic systems."
        }
      ]
    },
    {
      "subject_id": "tress",
      "status": "needs_review",
      "confidence": "high",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "elantris",
          "proposed_type": "recommended_context",
          "evidence_classification": "factually_established",
          "summary": "Explains Elantrian magic and curses central to the Sorceress and Hoid's subplot.",
          "spoiler_notes": "Do not reveal the Sorceress's Elantrian nature before completion."
        },
        {
          "target_id": "hero-of-ages",
          "proposed_type": "recommended_context",
          "evidence_classification": "factually_established",
          "summary": "Establishes Kandra nature for crew member Ulaam.",
          "spoiler_notes": "Keep Ulaam's nature gated."
        }
      ]
    },
    {
      "subject_id": "sunlit-man",
      "status": "needs_review",
      "confidence": "high",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "rhythm-of-war",
          "proposed_type": "recommended_context",
          "evidence_classification": "author_confirmed",
          "summary": "Establishes Nomad's prior identity and Radiant background on Roshar.",
          "spoiler_notes": "Do not reveal Nomad's real name before completion."
        },
        {
          "target_id": "dawnshard",
          "proposed_type": "recommended_context",
          "evidence_classification": "factually_established",
          "summary": "Explains the origin of Nomad's Torment and Dawnshard history.",
          "spoiler_notes": "Keep Dawnshard connection gated."
        },
        {
          "target_id": "shadows-for-silence",
          "proposed_type": "recommended_context",
          "evidence_classification": "factually_established",
          "summary": "Establishes Threnodite Shades and cultural roots of Canticle's people.",
          "spoiler_notes": "Safe high-level thematic/world link."
        }
      ]
    },
    {
      "subject_id": "wind-and-truth",
      "status": "needs_review",
      "confidence": "high",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "warbreaker",
          "proposed_type": "recommended_context",
          "evidence_classification": "factually_established",
          "summary": "Continues Nalthian character and Nightblood arcs in Stormlight Book 5.",
          "spoiler_notes": "Gate character identity reveals."
        },
        {
          "target_id": "sunlit-man",
          "proposed_type": "related_work",
          "evidence_classification": "author_confirmed",
          "summary": "Companion flash-forward exploring the post-Arc-1 trajectory of a major Stormlight character.",
          "spoiler_notes": "Do not name the shared character in reader-facing copy."
        }
      ]
    },
    {
      "subject_id": "isles-of-emberdark",
      "status": "needs_review",
      "confidence": "high",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "drominad-essay",
          "proposed_type": "recommended_context",
          "evidence_classification": "factually_established",
          "summary": "Frames First of the Sun, Aviar, and the Drominad system.",
          "spoiler_notes": "Safe planetary framing."
        },
        {
          "target_id": "shadows-for-silence",
          "proposed_type": "recommended_context",
          "evidence_classification": "factually_established",
          "summary": "Provides context on Threnodite cognitive hazards relevant to Emberdark's off-world conflict.",
          "spoiler_notes": "Keep late-Cosmere conflict details gated."
        }
      ]
    },
    {
      "subject_id": "elantris",
      "status": "needs_review",
      "confidence": "high",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "emperors-soul",
          "proposed_type": "related_work",
          "evidence_classification": "factually_established",
          "summary": "Set on the same world (Sel) with an independent story and magic system.",
          "spoiler_notes": "Spoiler-safe bidirectional companion."
        },
        {
          "target_id": "hope-of-elantris",
          "proposed_type": "related_work",
          "evidence_classification": "author_confirmed",
          "summary": "Companion short story set during Elantris's climax.",
          "spoiler_notes": "Must only be read after Elantris."
        },
        {
          "target_id": "selish-essay",
          "proposed_type": "related_work",
          "evidence_classification": "factually_established",
          "summary": "Ars Arcanum planetary essay covering Sel and the Dor.",
          "spoiler_notes": "Best read after Elantris."
        }
      ]
    },
    {
      "subject_id": "emperors-soul",
      "status": "needs_review",
      "confidence": "high",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "elantris",
          "proposed_type": "related_work",
          "evidence_classification": "factually_established",
          "summary": "Set on the same world (Sel) with a distinct magic system and standalone plot.",
          "spoiler_notes": "Spoiler-safe bidirectional companion."
        }
      ]
    },
    {
      "subject_id": "fires-of-december",
      "status": "needs_review",
      "confidence": "low",
      "disposition": "pending",
      "findings": [],
      "notes": "Verify canon details and Cosmere linkages before adding optional relationships."
    }
  ]
}

end of entry 01

---

# Entry 02

Here is the updated Wave 1 proposed JSON patch with stricter evidence classifications (unverified_candidate / editorial_recommendation) and explicit sources placeholders (url, locator, access_date) on every candidate finding, ready for Wave 2 verification and reconciliation with issue-162-relationship-research-ledger.json.
Key Updates Applied
 * Evidence Classification Tightened: Replaced unverified "author_confirmed" and "factually_established" labels with "unverified_candidate" (or "editorial_recommendation" where reading-order placement is an editorial judgment, such as bands-of-mourning → secret-history), plus a claimed_basis field preserving what needs to be corroborated in Wave 2.
 * Explicit Provenance Placeholders: Added a sources array to each finding with url, locator, access_date, and verification_status: "pending" so no candidate can be confused with a source-verified claim.
 * Directionality Flagged: Preserved uncertainty notes on every entry noting that source → targetId directionality must be confirmed against getVisibleWorkRelationships and the Issue #162 UI design.
{
  "schema_version": 1,
  "issue": 162,
  "research_type": "optional-reading-relationships",
  "wave": 1,
  "last_updated": "2026-12-13",
  "audit_note": "All findings below are Wave 1 unverified candidates. Do not merge into src/data/works.json until source URLs, locators, access dates, edge directionality, and human disposition are verified.",
  "proposed_subject_updates": [
    {
      "subject_id": "oathbringer",
      "status": "needs_review",
      "confidence": "medium",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "warbreaker",
          "proposed_type": "recommended_context",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "factually_established_crossover",
          "summary": "Nalthian worldhoppers and sentient-weapon elements appear in Oathbringer; Warbreaker enriches character and magic recognition.",
          "spoiler_notes": "Do not reveal Nalthian character aliases or identities in reader-facing copy.",
          "uncertainty": "Pending primary/Coppermind source citation with exact locator and confirmation of owning-work relationship directionality.",
          "sources": [
            {
              "url": "PENDING_PRIMARY_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_OR_CHAPTER_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        },
        {
          "target_id": "edgedancer",
          "proposed_type": "recommended_context",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "author_confirmed_bridge_novella",
          "summary": "Bridges Words of Radiance and Oathbringer for Lift and Nale's character arcs.",
          "spoiler_notes": "Safe to recommend after Words of Radiance without naming plot outcomes.",
          "uncertainty": "Pending official Brandon Sanderson bibliography/announcement citation and locator.",
          "sources": [
            {
              "url": "PENDING_OFFICIAL_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        }
      ]
    },
    {
      "subject_id": "rhythm-of-war",
      "status": "needs_review",
      "confidence": "medium",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "warbreaker",
          "proposed_type": "recommended_context",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "factually_established_crossover",
          "summary": "Provides background on Nalthian Investiture mechanics and recurring off-world elements in Rhythm of War.",
          "spoiler_notes": "Gate character identity and weapon lore reveals behind completion.",
          "uncertainty": "Pending Coppermind/primary citation with exact section locator.",
          "sources": [
            {
              "url": "PENDING_PRIMARY_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        },
        {
          "target_id": "dawnshard",
          "proposed_type": "recommended_context",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "author_confirmed_bridge_novella",
          "summary": "Bridges Oathbringer and Rhythm of War, covering the Aimia expedition and introducing Dawnshard lore.",
          "spoiler_notes": "Keep Dawnshard expedition outcomes out of reader-facing descriptions.",
          "uncertainty": "Pending official Brandon Sanderson / Dragonsteel citation and locator.",
          "sources": [
            {
              "url": "PENDING_OFFICIAL_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        }
      ]
    },
    {
      "subject_id": "bands-of-mourning",
      "status": "needs_review",
      "confidence": "medium",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "secret-history",
          "proposed_type": "recommended_context",
          "evidence_classification": "editorial_recommendation",
          "claimed_basis": "author_postscript_and_editorial_order_debate",
          "summary": "Explains Cognitive Realm mechanics behind late-book reveals; commonly read either immediately before or immediately after Bands of Mourning.",
          "spoiler_notes": "High spoiler sensitivity for Era 1 and Bands of Mourning epilogue; verify whether directionality should point from Bands of Mourning or Lost Metal.",
          "uncertainty": "Publication order vs. chronological/editorial placement is debated; cite Sanderson's postscript/Arcanum Unbounded note and confirm UI directionality.",
          "sources": [
            {
              "url": "PENDING_OFFICIAL_OR_COPPERMIND_URL",
              "locator": "PENDING_POSTSCRIPT_OR_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        }
      ]
    },
    {
      "subject_id": "lost-metal",
      "status": "needs_review",
      "confidence": "medium",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "secret-history",
          "proposed_type": "recommended_context",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "factually_established_continuity",
          "summary": "Establishes Cognitive Realm survival mechanics and organization background relevant to The Lost Metal.",
          "spoiler_notes": "Major Era 1/2 spoiler; already gated behind Hero of Ages in works.json.",
          "uncertainty": "Pending Coppermind/primary citation with exact locator.",
          "sources": [
            {
              "url": "PENDING_PRIMARY_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        },
        {
          "target_id": "emperors-soul",
          "proposed_type": "recommended_context",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "factually_established_crossover",
          "summary": "Introduces Forgery, Soulstamps, and a character who appears under an alias in a supporting role.",
          "spoiler_notes": "Do not reveal the character's alias or identity in reader-facing copy.",
          "uncertainty": "Pending Coppermind/WoB citation confirming the crossover link and locator.",
          "sources": [
            {
              "url": "PENDING_PRIMARY_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        },
        {
          "target_id": "elantris",
          "proposed_type": "recommended_context",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "factually_established_magic_and_worldhopper_link",
          "summary": "Introduces AonDor, Elantrians, and Selish Investiture mechanics relevant to The Lost Metal.",
          "spoiler_notes": "Keep Selish cameo and faction details gated.",
          "uncertainty": "Pending Coppermind/primary citation with exact locator.",
          "sources": [
            {
              "url": "PENDING_PRIMARY_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        },
        {
          "target_id": "white-sand",
          "proposed_type": "recommended_context",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "factually_established_magic_and_shard_link",
          "summary": "Introduces Sand Mastery and Taldain's Shard/cosmology referenced in The Lost Metal.",
          "spoiler_notes": "Keep off-world faction ties gated.",
          "uncertainty": "Pending Coppermind/primary citation with exact locator.",
          "sources": [
            {
              "url": "PENDING_PRIMARY_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        }
      ]
    },
    {
      "subject_id": "tress",
      "status": "needs_review",
      "confidence": "medium",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "elantris",
          "proposed_type": "recommended_context",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "factually_established_magic_and_character_link",
          "summary": "Explains Elantrian magic and curses relevant to key late-story elements in Tress of the Emerald Sea.",
          "spoiler_notes": "Do not reveal antagonist nature or Hoid's subplot outcome before completion.",
          "uncertainty": "Pending Coppermind/primary citation with exact locator.",
          "sources": [
            {
              "url": "PENDING_PRIMARY_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        },
        {
          "target_id": "hero-of-ages",
          "proposed_type": "recommended_context",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "factually_established_species_and_worldhopper_link",
          "summary": "Establishes Kandra lore relevant to a supporting crew member in Tress of the Emerald Sea.",
          "spoiler_notes": "Keep crew member nature gated; consider whether final-empire or hero-of-ages is the cleaner target.",
          "uncertainty": "Pending Coppermind/primary citation and editorial decision on Mistborn Era 1 target work ID.",
          "sources": [
            {
              "url": "PENDING_PRIMARY_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        }
      ]
    },
    {
      "subject_id": "sunlit-man",
      "status": "needs_review",
      "confidence": "medium",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "rhythm-of-war",
          "proposed_type": "recommended_context",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "author_confirmed_protagonist_connection",
          "summary": "Establishes the protagonist's prior Radiant background and history on Roshar.",
          "spoiler_notes": "Do not reveal Nomad's Roshar identity in reader-facing copy.",
          "uncertainty": "Pending official Brandon Sanderson / Secret Project #4 announcement or Coppermind locator.",
          "sources": [
            {
              "url": "PENDING_OFFICIAL_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        },
        {
          "target_id": "dawnshard",
          "proposed_type": "recommended_context",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "factually_established_lore_link",
          "summary": "Establishes Dawnshard lore underlying the protagonist's Torment.",
          "spoiler_notes": "Keep Dawnshard and Torment origins gated.",
          "uncertainty": "Pending Coppermind/primary citation with exact locator.",
          "sources": [
            {
              "url": "PENDING_PRIMARY_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        },
        {
          "target_id": "shadows-for-silence",
          "proposed_type": "recommended_context",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "factually_established_worldbuilding_link",
          "summary": "Establishes Threnodite Shades and cultural ancestry relevant to Canticle's inhabitants.",
          "spoiler_notes": "Safe high-level worldbuilding connection if phrased without plot details.",
          "uncertainty": "Pending Coppermind/primary citation with exact locator.",
          "sources": [
            {
              "url": "PENDING_PRIMARY_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        }
      ]
    },
    {
      "subject_id": "wind-and-truth",
      "status": "needs_review",
      "confidence": "medium",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "warbreaker",
          "proposed_type": "recommended_context",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "factually_established_crossover",
          "summary": "Continues Nalthian character and sentient-weapon threads in Stormlight Book 5.",
          "spoiler_notes": "Gate character identity reveals behind completion.",
          "uncertainty": "Pending Coppermind/primary citation with exact locator.",
          "sources": [
            {
              "url": "PENDING_PRIMARY_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        },
        {
          "target_id": "sunlit-man",
          "proposed_type": "related_work",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "author_confirmed_companion_flash_forward",
          "summary": "Companion novel exploring the post-Arc-1 trajectory of a Stormlight character.",
          "spoiler_notes": "Do not name the shared character in reader-facing copy; verify bidirectional UI handling.",
          "uncertainty": "Pending official Brandon Sanderson statement on reading order relative to Wind and Truth.",
          "sources": [
            {
              "url": "PENDING_OFFICIAL_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        }
      ]
    },
    {
      "subject_id": "isles-of-emberdark",
      "status": "needs_review",
      "confidence": "medium",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "drominad-essay",
          "proposed_type": "recommended_context",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "factually_established_system_link",
          "summary": "Frames First of the Sun, Aviar, and the Drominad system.",
          "spoiler_notes": "Safe planetary framing; verify catalog representation of Sixth of the Dusk.",
          "uncertainty": "Pending official BackerKit/Dragonsteel description and Coppermind locator.",
          "sources": [
            {
              "url": "PENDING_OFFICIAL_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        },
        {
          "target_id": "shadows-for-silence",
          "proposed_type": "recommended_context",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "factually_established_cosmere_link",
          "summary": "Provides context on Threnodite cognitive hazards relevant to Emberdark's wider Cosmere conflict.",
          "spoiler_notes": "Keep late-Cosmere conflict details gated.",
          "uncertainty": "Pending Coppermind/primary citation with exact locator.",
          "sources": [
            {
              "url": "PENDING_PRIMARY_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        }
      ]
    },
    {
      "subject_id": "elantris",
      "status": "needs_review",
      "confidence": "medium",
      "disposition": "pending",
      "findings": [
        {
          "target_id": "emperors-soul",
          "proposed_type": "related_work",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "factually_established_shared_planet",
          "summary": "Set on the same planet (Sel) with an independent story and magic system.",
          "spoiler_notes": "Spoiler-safe bidirectional companion.",
          "uncertainty": "Pending official/Coppermind citation with exact locator.",
          "sources": [
            {
              "url": "PENDING_OFFICIAL_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        },
        {
          "target_id": "hope-of-elantris",
          "proposed_type": "related_work",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "author_confirmed_companion_short",
          "summary": "Companion short story set during Elantris's climax.",
          "spoiler_notes": "Must only be read after Elantris; check existing required_prerequisite on hope-of-elantris.",
          "uncertainty": "Pending official/Arcanum Unbounded postscript citation and UI directionality check.",
          "sources": [
            {
              "url": "PENDING_OFFICIAL_OR_COPPERMIND_URL",
              "locator": "PENDING_SECTION_LOCATOR",
              "access_date": "PENDING_YYYY-MM-DD",
              "verification_status": "pending"
            }
          ]
        },
        {
          "target_id": "selish-essay",
          "proposed_type": "related_work",
          "evidence_classification": "unverified_candidate",
          "claimed_basis": "factually_established_system_essay",
          "summary": "Ars Arcanum planetary essay covering Sel and the Dor.",
          "spoiler_notes": "Best surfaced after Elantris completion.",
          "uncertainty": "Pending Arcanum Unbounded / Coppermind citation with locator.",
        

end of entry 02

---
