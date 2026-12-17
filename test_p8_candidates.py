import json

with open('/tmp/existing_words_with_p7.json') as f:
    existing = set(w.lower() for w in json.load(f))

# Also add batch 1
import sys
sys.path.insert(0, 'scripts')
from data_p8_batch1 import deduped_p8_b1
for it in deduped_p8_b1:
    existing.add(it[0].lower())

print(f"Total existing including batch 1: {len(existing)}")

st_pool = [
    # S
    "Sabbatical", "Sabotage", "Sacrilege", "Safeguard", "Sagacity", "Salient", "Salubrious", "Salvage", "Sanctimonious", "Sanction",
    "Sanguine", "Sarcasm", "Satiate", "Satirize", "Saunter", "Scathing", "Schism", "Scintillating", "Scourge", "Scrupulous",
    "Scrutinize", "Scurrility", "Seclusion", "Sedate", "Sedentary", "Sedulous", "Seismic", "Seminal", "Senescence", "Sententious",
    "Sentient", "Sepulchral", "Sequester", "Serendipity", "Servile", "Shibboleth", "Shrewd", "Sinewy", "Sinuous", "Skullduggery",
    "Slander", "Slapdash", "Slovenly", "Smolder", "Sobriety", "Sojourn", "Solace", "Solemnity", "Solicitous", "Soliloquy",
    # T
    "Tactile", "Tangential", "Tantamount", "Taper", "Tautology", "Temerity", "Temperance", "Tempestuous", "Tenacious", "Tendril",
    "Tenet", "Tenuous", "Tepid", "Terminus", "Terrestrial", "Testimonial", "Thespian", "Throng", "Timorous", "Tirade",
    "Tithe", "Titular", "Torpid", "Torque", "Tortuous", "Totemic", "Toxicology", "Tractable", "Traitorous", "Tranquility",
    "Transcend", "Transgression", "Transience", "Transient", "Transmute", "Traverse", "Treacherous", "Trepidation", "Tribute", "Tripartite"
]

uz_pool = [
    # U
    "Ubiquitous", "Ulterior", "Umbrage", "Unabashed", "Unassailable", "Uncanny", "Uncouth", "Unctuous", "Understate", "Undulate",
    "Unequivocal", "Unfathomable", "Unflagging", "Unheralded", "Unilateral", "Unimpeachable", "Unmitigated", "Unprecedented", "Unravel", "Unrelenting",
    "Unscrupulous", "Unseemly", "Unsparing", "Untenable", "Unwavering", "Upbraid", "Upheaval", "Uproarious", "Urbane", "Usurp",
    # V
    "Vacillate", "Vacuous", "Vagary", "Valediction", "Valiant", "Valid", "Valor", "Vanguard", "Vapid", "Variegated",
    "Vehement", "Venerable", "Venerate", "Veracious", "Veracity", "Verbose", "Verdant", "Veritable", "Vestige", "Vexation",
    "Viable", "Vicarious", "Vicissitude", "Vigilant", "Vilify", "Vindicate", "Vindictive", "Virulent", "Visceral", "Viscous",
    "Vituperate", "Vivacious", "Vivid", "Vociferous", "Volatile", "Volition", "Voluble", "Voracious", "Vortex", "Vulnerable",
    # W-Z
    "Waffle", "Wanderlust", "Wane", "Wanton", "Warrant", "Wary", "Wayward", "Whimsical", "Winsome", "Wistful",
    "Wither", "Wizened", "Wrath", "Wreak", "Wretched", "Writhe", "Xenophile", "Xerography", "Yearn", "Yielding",
    "Yoke", "Zealot", "Zealous", "Zenith", "Zephyr"
]

valid_st = [w for w in st_pool if w.lower() not in existing]
valid_uz = [w for w in uz_pool if w.lower() not in existing]

print(f"Valid ST words available: {len(valid_st)}")
print(f"Valid UZ words available: {len(valid_uz)}")
