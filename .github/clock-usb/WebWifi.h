#pragma once
#include <esp_partition.h>
#include <esp_rom_crc.h>

// A record occupies its own sector. Only the installer ever writes this partition.
struct WebWifi {
  char magic[4], ssid[33], pass[64];
  uint8_t reserved[3];
  uint32_t crc;
};
static_assert(sizeof(WebWifi)==108 && offsetof(WebWifi,crc)==104);
static WebWifi network;

static void loadWebWifi() {
  const auto part=esp_partition_find_first(esp_partition_type_t(0x40),
                                           esp_partition_subtype_t(0), "clockwifi");
  WebWifi value={};
  if (part && part->address==0x290000 && part->size==4096 &&
      esp_partition_read(part,0,&value,sizeof(value))==ESP_OK &&
      !memcmp(value.magic,"C3W1",4) && value.ssid[0] && !value.ssid[32] &&
      !value.pass[63] && (!value.pass[0] || strlen(value.pass)>=8) &&
      esp_rom_crc32_le(0,reinterpret_cast<const uint8_t*>(&value),104)==value.crc) {
    network=value;
  }
}
#define CLOCK_SSID network.ssid
#define CLOCK_PASS network.pass
