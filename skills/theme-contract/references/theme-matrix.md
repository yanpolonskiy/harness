# A two-theme audit for an asset-tagging dashboard

The dashboard offers Select item, Save tag, and Cancel. Both modes expose the same action identifiers and guards; their order, labels and illustration can differ within accepted localization and layout rules.

| Test | Light | Dark |
| --- | --- | --- |
| Selected item, no draft | Save disabled | Save disabled |
| Valid draft | Save and Cancel enabled | Save and Cancel enabled |
| Save pending | Save disabled; pending feedback | Save disabled; pending feedback |
| Save fails | Draft retained; retry available | Draft retained; retry available |
| Save succeeds | Updated tag shown | Updated tag shown |

Required token roles are background, text, surface, border, action, focus, error; light and dark each supply the seven roles. Automated fixtures can reject a missing role or changed action ID. A rendered test is still required for contrast, focus visibility, labels and actual transition behavior; matching token keys and action IDs does not prove those properties.

Use the same seeded data, browser and viewport to capture each mode. A distinct appearance with the same action/state outcomes is a pass.
