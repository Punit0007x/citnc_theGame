#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "CITNCGameMode.generated.h"

UCLASS()
class CITNCCAMPUS_API ACITNCGameMode : public AGameModeBase
{
    GENERATED_BODY()
public:
    ACITNCGameMode();
    virtual void BeginPlay() override;
};
