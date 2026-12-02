#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "CITNCGate.generated.h"

class UBoxComponent;
class UStaticMeshComponent;
class USceneComponent;

UCLASS()
class CITNCCAMPUS_API ACITNCGate : public AActor
{
    GENERATED_BODY()
public:
    ACITNCGate();
    virtual void Tick(float DeltaTime) override;

    UFUNCTION(BlueprintCallable, Category = "Campus Gate")
    void ToggleGate();

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Campus Gate")
    FString GateLabel = TEXT("MAIN ENTRY GATE 1");

protected:
    virtual void BeginPlay() override;

private:
    UPROPERTY(VisibleAnywhere)
    USceneComponent* Root;

    UPROPERTY(VisibleAnywhere)
    USceneComponent* BarrierPivot;

    UPROPERTY(VisibleAnywhere)
    UBoxComponent* TriggerBox;

    bool bPlayerNear = false;
    bool bManualOverride = false;
    bool bManualOpen = false;
    float OpenAlpha = 0.0f;

    UFUNCTION()
    void OnOverlapBegin(UPrimitiveComponent* OverlappedComp, AActor* OtherActor, UPrimitiveComponent* OtherComp, int32 OtherBodyIndex, bool bFromSweep, const FHitResult& SweepResult);

    UFUNCTION()
    void OnOverlapEnd(UPrimitiveComponent* OverlappedComp, AActor* OtherActor, UPrimitiveComponent* OtherComp, int32 OtherBodyIndex);
};
