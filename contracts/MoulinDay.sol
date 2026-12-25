// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @notice The public day band. No token, no custody, no owner.
/// @dev Matches the site: FNV-1a of the ASCII date "YYYY-MM-DD", then modulo 7168, width 1024.
contract MoulinDay {
    uint32 private constant OFFSET = 2166136261;
    uint32 private constant PRIME = 16777619;
    uint256 private constant SPAN = 8192 - 1024;
    uint256 private constant WIDTH = 1024;

    event BandPublished(string day, uint256 lo, uint256 hi, address publisher);

    function band(string calldata day) external pure returns (uint256 lo, uint256 hi) {
        return _band(day);
    }

    function publish(string calldata day) external {
        (uint256 lo, uint256 hi) = _band(day);
        emit BandPublished(day, lo, hi, msg.sender);
    }

    function _band(string calldata day) private pure returns (uint256 lo, uint256 hi) {
        bytes memory raw = bytes(day);
        require(raw.length == 10, "day");
        require(raw[4] == "-" && raw[7] == "-", "day");
        uint32 hash = OFFSET;
        unchecked {
            for (uint256 i = 0; i < 10; i++) {
                hash ^= uint8(raw[i]);
                hash *= PRIME;
            }
        }
        lo = uint256(hash) % SPAN;
        hi = lo + WIDTH;
    }
}
